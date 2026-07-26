/* =============================================================================
   PROMINENCE FOOTBALL ACADEMY — Interaction layer
   Smooth scroll · reveals · count-ups · testimonials · atmosphere canvas ·
   navigation · accordion · trial form · cinematic page transitions.
   Everything degrades gracefully (no-JS safe) and respects reduced motion.
   ========================================================================== */
(function () {
  "use strict";

  var html = document.documentElement;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var entering = html.classList.contains("is-entering");
  var NAV_OFFSET = 92;

  /* ----------------------------------------------------------- Footer year */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ------------------------------------------------- Blur-up image fade-in */
  $$("img.blurup").forEach(function (img) {
    var done = function () { img.classList.add("is-loaded"); };
    if (img.complete && img.naturalWidth > 0) done();
    else { img.addEventListener("load", done, { once: true }); img.addEventListener("error", done, { once: true }); }
  });

  /* ------------------------------------------------------- Smooth scroll */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, autoRaf: false });
    if (hasGSAP) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  function scrollToHash(hash) {
    var target = document.getElementById(hash.slice(1));
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { offset: -NAV_OFFSET, duration: 1.2 });
    else { var y = target.getBoundingClientRect().top + window.pageYOffset - NAV_OFFSET; window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" }); }
  }

  /* ---------------------------------------------------------- Header state */
  var header = $("#header");
  if (header) {
    var lastY = window.pageYOffset, ticking = false;
    var onScroll = function () {
      var y = window.pageYOffset;
      header.classList.toggle("is-scrolled", y > 40);
      if (!document.body.classList.contains("menu-open")) {
        if (y > lastY && y > 640) header.classList.add("is-hidden");
        else header.classList.remove("is-hidden");
      }
      lastY = y; ticking = false;
    };
    var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
    window.addEventListener("scroll", req, { passive: true });
    onScroll();
  }

  /* --------------------------------------------------------- Mobile menu */
  var toggle = $("#navToggle"), menu = $("#mobileMenu");
  function openMenu() {
    document.body.classList.add("menu-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    if (menu) menu.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop();
  }
  function closeMenu() {
    if (!document.body.classList.contains("menu-open")) return;
    document.body.classList.remove("menu-open");
    if (toggle) { toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-label", "Open menu"); }
    if (menu) menu.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      document.body.classList.contains("menu-open") ? closeMenu() : openMenu();
    });
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* --------------------------------------------------- Scroll reveals */
  // [data-clip-reveal] rides the same observer/timing as [data-reveal] — the
  // CSS decides whether that means an opacity fade or a clip-path wipe.
  var revealEls = $$("[data-reveal], [data-clip-reveal]");
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("reveal-in"); });
  } else {
    var groups = new Map();
    revealEls.forEach(function (el) {
      var p = el.parentElement;
      var i = groups.get(p) || 0; groups.set(p, i + 1);
      el.style.transitionDelay = Math.min(i * 0.08, 0.4) + "s";
    });
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("reveal-in"); revObs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });
    revealEls.forEach(function (el) { revObs.observe(el); });
  }

  /* ----------------------------------------------------------- Count-ups */
  var counters = $$("[data-count]");
  if (counters.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      counters.forEach(function (el) { el.textContent = (+el.dataset.count).toLocaleString("en-IN"); });
    } else {
      counters.forEach(function (el) { el.textContent = "0"; });
      // Replays every time the counter scrolls back into view (resets when it leaves)
      var cObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var el = en.target;
          if (en.isIntersecting) {
            if (el._counting) return;          // already running / settled while visible
            el._counting = true;
            var target = +el.dataset.count, dur = 1500, t0 = performance.now();
            (function tick(now) {
              if (!el._counting) return;       // bail if it left the viewport mid-count
              var p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
              el.textContent = Math.round(target * e).toLocaleString("en-IN");
              if (p < 1) requestAnimationFrame(tick); else el.textContent = target.toLocaleString("en-IN");
            })(t0);
          } else {
            el._counting = false;              // reset so it animates again next time
            el.textContent = "0";
          }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { cObs.observe(el); });
    }
  }

  /* ----------------------------------------------------- Hero line intro */
  function heroIntro() {
    if (!hasGSAP || reduce) return;
    var lines = $$("[data-hero-line]");
    // gsap.from keeps lines visible by default — if the intro never runs they still show
    if (lines.length) gsap.from(lines, { yPercent: 115, duration: 1, ease: "power3.out", stagger: 0.1 });
  }

  /* ------------------------------------------------- Layered hero parallax */
  // Depth cue: background drifts slowest, the glow drifts the opposite way
  // (a distant light source), the content block drifts a touch nearer to the
  // camera — three planes reading as real depth instead of a single flat move.
  if (hasGSAP && !reduce) {
    $$(".hero, .page-hero").forEach(function (sec) {
      var bg = sec.querySelector(".hero__bg img, .page-hero__bg img");
      var glow = sec.querySelector(".hero__glow, .page-hero__glow");
      var content = sec.querySelector(".hero__content, .page-hero > .container");
      var trig = { trigger: sec, start: "top top", end: "bottom top", scrub: true };
      if (bg) gsap.to(bg, { yPercent: 14, ease: "none", scrollTrigger: trig });
      if (glow) gsap.to(glow, { yPercent: -10, ease: "none", scrollTrigger: trig });
      if (content) gsap.to(content, { yPercent: 6, ease: "none", scrollTrigger: trig });
    });

    // Split/way media images drift against their text column for the same
    // sense of depth, scoped to each section's own scroll-through range.
    $$(".split__media .media img, .way__media .media img").forEach(function (img) {
      var sec = img.closest(".split, .way__row");
      if (!sec) return;
      gsap.to(img, { yPercent: 9, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }

  /* --------------------------------------------- Word-choreography reveals */
  // Splits a heading into per-word spans (nested markup like .accent-word is
  // kept intact as a single "word") so text arrives as a cascade rather than
  // a single block fade — used sparingly, on section headings only.
  function splitWords(el) {
    if (el._split) return el._split;
    var frag = document.createDocumentFragment(), words = [];
    function wrap(node) {
      var outer = document.createElement("span");
      outer.className = "split-word";
      var inner = document.createElement("span");
      inner.className = "split-word__inner";
      if (node.nodeType === 3) inner.textContent = node.textContent;
      else inner.appendChild(node.cloneNode(true));
      outer.appendChild(inner);
      frag.appendChild(outer);
      words.push(inner);
    }
    Array.prototype.forEach.call(el.childNodes, function (node) {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(function (chunk) {
          if (!chunk) return;
          if (/^\s+$/.test(chunk)) frag.appendChild(document.createTextNode(chunk));
          else wrap(document.createTextNode(chunk));
        });
      } else if (node.nodeName === "BR") frag.appendChild(node.cloneNode(true));
      else wrap(node);
    });
    var label = el.textContent;
    el.textContent = "";
    el.appendChild(frag);
    el.setAttribute("aria-label", label.trim());
    el._split = words;
    return words;
  }
  if (hasGSAP && !reduce) {
    $$('[data-split="words"]').forEach(function (el) {
      var words = splitWords(el);
      gsap.set(words, { yPercent: 130 });
      ScrollTrigger.create({
        trigger: el, start: "top 85%", once: true,
        onEnter: function () { gsap.to(words, { yPercent: 0, duration: .9, ease: "power3.out", stagger: .025 }); }
      });
    });
  }

  /* ------------------------------------------------- Chapter scroll-scrub */
  // One sanctioned "pinned storytelling" beat per page: the section briefly
  // holds while its image settles and badge/glow resolve, tied directly to
  // scroll position so it plays forward and reverses naturally on scroll up.
  if (hasGSAP && !reduce) {
    $$("[data-chapter]").forEach(function (sec) {
      var img = sec.querySelector(".media img");
      var glow = sec.querySelector(".glow-ring");
      var badge = sec.querySelector(".split__badge");
      if (!img) return;
      gsap.set(img, { scale: 1.16 });
      if (glow) gsap.set(glow, { opacity: 0, scale: .82 });
      if (badge) gsap.set(badge, { opacity: 0, y: 26 });
      var tl = gsap.timeline({
        scrollTrigger: { trigger: sec, start: "top top+=90", end: "+=65%", scrub: .6, pin: true, pinSpacing: true }
      });
      tl.to(img, { scale: 1, ease: "none" }, 0);
      if (glow) tl.to(glow, { opacity: 1, scale: 1, ease: "none" }, 0);
      if (badge) tl.to(badge, { opacity: 1, y: 0, ease: "none" }, .15);
    });
  }

  /* -------------------------------------------------- Timeline line-draw */
  // The connecting line draws itself as the journey scrolls into view —
  // fits a chronological narrative better than a fade. Defaults fully drawn
  // via CSS (--tl-progress:1) so it's correct without JS/GSAP.
  if (hasGSAP && !reduce) {
    $$(".timeline").forEach(function (tl) {
      gsap.set(tl, { "--tl-progress": 0 });
      gsap.to(tl, { "--tl-progress": 1, ease: "none", scrollTrigger: { trigger: tl, start: "top 75%", end: "bottom 65%", scrub: .5 } });
    });
  }

  /* ------------------------------------------------------- Magnetic CTAs */
  // Primary CTAs pull gently toward the cursor within their own bounds —
  // desktop/mouse only, a common premium-agency hover signature.
  if (!reduce && hasGSAP && window.matchMedia && !window.matchMedia("(pointer: coarse)").matches) {
    $$(".btn--gold.btn--lg").forEach(function (btn) {
      btn.classList.add("is-magnetic");
      var strength = 16;
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var tx = ((e.clientX - r.left - r.width / 2) / r.width) * strength;
        var ty = ((e.clientY - r.top - r.height / 2) / r.height) * strength;
        gsap.to(btn, { x: tx, y: ty, duration: .4, ease: "power2.out" });
      });
      btn.addEventListener("mouseleave", function () {
        gsap.to(btn, { x: 0, y: 0, duration: .6, ease: "elastic.out(1,0.5)" });
      });
    });
  }

  /* ---------------------------------------------------- Testimonial wall */
  // Continuous right-to-left auto-scroll. The track is duplicated so the CSS
  // translateX(-50%) loops seamlessly; hovering a card pauses + zooms (CSS).
  var twTrack = $("[data-testimonials] .tw-marquee__track");
  if (twTrack && !reduce) {
    $$(".tcard", twTrack).forEach(function (card) {
      var clone = card.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      twTrack.appendChild(clone);
    });
  }

  /* ------------------------------------------------------------ FAQ */
  $$(".faq__item").forEach(function (item) {
    var q = item.querySelector(".faq__q"), a = item.querySelector(".faq__a");
    if (!q || !a) return;
    q.setAttribute("aria-expanded", "false");
    q.addEventListener("click", function () {
      var open = item.classList.contains("is-open");
      $$(".faq__item.is-open").forEach(function (o) {
        if (o !== item) { o.classList.remove("is-open"); o.querySelector(".faq__a").style.height = "0px"; o.querySelector(".faq__q").setAttribute("aria-expanded", "false"); }
      });
      if (open) { item.classList.remove("is-open"); a.style.height = "0px"; q.setAttribute("aria-expanded", "false"); }
      else { item.classList.add("is-open"); a.style.height = a.scrollHeight + "px"; q.setAttribute("aria-expanded", "true"); }
    });
  });
  window.addEventListener("resize", function () {
    $$(".faq__item.is-open .faq__a").forEach(function (a) { a.style.height = a.scrollHeight + "px"; });
  });

  /* ------------------------------------------------- Atmosphere canvas */
  function initAtmosphere(canvas) {
    if (reduce) return;
    var ctx = canvas.getContext("2d");
    var w, h, dpr, parts, running = false, rafId;
    // Particles drift gently toward the pointer, like fireflies drawn to
    // light — desktop only (canvas has pointer-events:none, so we listen on
    // the section it sits in and translate coordinates onto the canvas).
    var pointer = { x: 0, y: 0, active: false };
    var sec = canvas.closest("section") || canvas.parentElement;
    if (sec && window.matchMedia && !window.matchMedia("(pointer: coarse)").matches) {
      sec.addEventListener("mousemove", function (e) {
        var r = canvas.getBoundingClientRect();
        pointer.x = (e.clientX - r.left) * dpr;
        pointer.y = (e.clientY - r.top) * dpr;
        pointer.active = true;
      });
      sec.addEventListener("mouseleave", function () { pointer.active = false; });
    }
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = canvas.getBoundingClientRect();
      w = canvas.width = Math.max(1, Math.round(r.width * dpr));
      h = canvas.height = Math.max(1, Math.round(r.height * dpr));
    }
    function make() {
      var count = Math.max(10, Math.min(60, Math.round((w * h) / (30000 * dpr))));
      parts = [];
      for (var i = 0; i < count; i++) parts.push({
        x: Math.random() * w, y: Math.random() * h,
        r: (Math.random() * 1.8 + 0.6) * dpr,
        sp: (Math.random() * 0.3 + 0.06) * dpr,
        ph: Math.random() * Math.PI * 2,
        hue: Math.random() < 0.72 ? "74,168,255" : "212,176,106",
        a: Math.random() * 0.4 + 0.1
      });
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.sp; p.ph += 0.006; p.x += Math.sin(p.ph) * 0.3 * dpr;
        if (pointer.active) {
          var dx = pointer.x - p.x, dy = pointer.y - p.y, dist = Math.sqrt(dx * dx + dy * dy) || 1;
          var pull = Math.max(0, 1 - dist / (220 * dpr));
          if (pull > 0) { p.x += (dx / dist) * pull * .6 * dpr; p.y += (dy / dist) * pull * .6 * dpr; }
        }
        if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
        var R = p.r * 4, g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
        g.addColorStop(0, "rgba(" + p.hue + "," + p.a + ")");
        g.addColorStop(1, "rgba(" + p.hue + ",0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI * 2); ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    }
    function start() { if (running) return; running = true; rafId = requestAnimationFrame(draw); }
    function stop() { running = false; cancelAnimationFrame(rafId); }
    size(); make();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { e[0].isIntersecting ? start() : stop(); }, { threshold: 0 }).observe(canvas);
    } else start();
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { size(); make(); }, 200); });
  }
  $$("[data-atmosphere]").forEach(initAtmosphere);

  /* ------------------------------------------------------- Trial form */
  $$("[data-trial-form]").forEach(function (form) {
    var status = form.querySelector(".form-status");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var d = new FormData(form), v = function (k) { return (d.get(k) || "—").toString().trim() || "—"; };
      var text =
        "Hi Prominence FA! I'd like to book a free trial.\n\n" +
        "Child's name: " + v("child") + "\n" +
        "Child's age: " + v("age") + "\n" +
        "Preferred program: " + v("program") + "\n" +
        "Parent's name: " + v("name") + "\n" +
        "Phone: " + v("phone") + "\n" +
        "Message: " + v("message");
      window.open("https://wa.me/919599208864?text=" + encodeURIComponent(text), "_blank", "noopener");
      if (status) { status.textContent = "Opening WhatsApp to send your request — thank you!"; status.className = "form-status ok"; }
      form.reset();
    });
  });

  /* --------------------------------------------- Page transition curtain */
  var curtain = $("#curtain"), preloader = $("#preloader"), started = false;

  function hidePreloader() {
    if (!preloader) return;
    preloader.classList.add("is-done");
    setTimeout(function () { if (preloader && preloader.parentNode) preloader.parentNode.removeChild(preloader); }, 700);
  }
  function startContent() {
    if (started) return; started = true;
    // Deliberately called immediately (not after the curtain finishes) so
    // the hero lines are already mid-reveal, still settling, when the
    // curtain clears — reads as "revealing into a scene," not two beats.
    heroIntro();
    if (hasGSAP && window.ScrollTrigger) ScrollTrigger.refresh();
  }

  function coverThenGo(url) {
    if (!curtain || reduce) { window.location.href = url; return; }
    try { sessionStorage.setItem("pfa-nav", "1"); } catch (e) {}
    curtain.classList.add("is-active");
    var crest = curtain.querySelector(".transition-curtain__crest");
    curtain.style.transition = "transform .6s cubic-bezier(.76,0,.24,1)";
    void curtain.offsetWidth;
    curtain.style.transform = "translateY(0)";
    if (crest) { crest.style.transition = "opacity .4s ease .15s"; crest.style.opacity = "1"; }
    var done = false, go = function () { if (done) return; done = true; window.location.href = url; };
    curtain.addEventListener("transitionend", go, { once: true });
    setTimeout(go, 750);
  }
  function revealCurtain() {
    if (!curtain) return;
    var crest = curtain.querySelector(".transition-curtain__crest");
    curtain.style.transition = "transform .7s cubic-bezier(.76,0,.24,1)";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        curtain.style.transform = "translateY(-100%)";
        if (crest) { crest.style.transition = "opacity .3s ease"; crest.style.opacity = "0"; }
      });
    });
    setTimeout(function () {
      html.classList.remove("is-entering");
      curtain.classList.remove("is-active");
      curtain.style.transition = "none";
      curtain.style.transform = "translateY(100%)";
    }, 760);
  }

  // Intercept internal navigations + in-page anchors
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest("a");
    if (!a) return;
    var href = a.getAttribute("href");
    if (!href) return;
    if (href.charAt(0) === "#") { if (href.length > 1) { e.preventDefault(); closeMenu(); scrollToHash(href); } return; }
    if (a.target === "_blank" || a.hasAttribute("download")) return;
    if (/^(tel:|mailto:|https?:|\/\/)/i.test(href)) return; // external / protocol links
    e.preventDefault();
    closeMenu();
    coverThenGo(a.href);
  });

  // Reset transient state if page restored from bfcache
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) {
      html.classList.remove("is-entering");
      if (curtain) { curtain.classList.remove("is-active"); curtain.style.transition = "none"; curtain.style.transform = "translateY(100%)"; }
      hidePreloader();
    }
  });

  /* ------------------------------------------------------- Boot sequence */
  try { sessionStorage.removeItem("pfa-nav"); } catch (e) {}

  if (entering) {
    hidePreloader();
    revealCurtain();
    startContent();
  } else if (reduce) {
    startContent();
  } else {
    var booted = false;
    var boot = function () { if (booted) return; booted = true; hidePreloader(); startContent(); };
    window.addEventListener("load", function () { setTimeout(boot, 350); });
    setTimeout(boot, 2600); // safety fallback
  }
})();
