(function () {
  "use strict";

  var cfg = window.GROWIN || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hasGsap = !!(window.gsap && typeof window.gsap.to === "function");
  var motion = hasGsap && !reduce.matches;
  if (motion) document.documentElement.classList.add("is-motion");

  /* Runs once, when the element gets close to the viewport. Replaces
     ScrollTrigger, which was 18 KB for four small jobs. */
  function onceInView(el, cb, rootMargin) {
    if (!("IntersectionObserver" in window)) {
      cb();
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            io.unobserve(entry.target);
            cb();
          }
        });
      },
      { rootMargin: rootMargin || "0px 0px -10% 0px" }
    );
    io.observe(el);
  }

  /* ---------- links ---------- */

  function wireLinks() {
    var i;
    if (cfg.FIGMA_PROTO_URL) {
      var prototypes = document.querySelectorAll('a[data-link="prototype"]');
      for (i = 0; i < prototypes.length; i++) prototypes[i].href = cfg.FIGMA_PROTO_URL;
    }
    if (!cfg.PROPOSAL_URL) {
      var hidden = document.querySelectorAll('[data-link="proposal"]');
      for (i = 0; i < hidden.length; i++) hidden[i].hidden = true;
    }
  }



  /* ---------- sliced screens ---------- */

  /* Cards run their loops only while they are on screen. Without this the four
     animations would keep ticking from the top of the page to the footer. */
  function initMiniScreens() {
    var cards = document.querySelectorAll(".detail-card, .device-main");
    if (!cards.length) return;
    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < cards.length; i++) cards[i].classList.add("is-live");
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          e.target.classList.toggle("is-live", e.isIntersecting);
        });
      },
      { threshold: 0.25 }
    );
    for (var j = 0; j < cards.length; j++) io.observe(cards[j]);
  }

  /* ---------- sticky header hairline ---------- */

  function initHeader() {
    var header = document.querySelector(".site-header");
    var toTop = document.querySelector(".to-top");
    if (!header) return;
    function update() {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      /* One scroll listener for both: the hairline and the floating button. */
      if (toTop) {
        toTop.classList.toggle("is-on", window.scrollY > window.innerHeight * 0.8);
      }
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  /* ---------- screen loops ---------- */

  /* Pause a timeline whenever its device leaves the viewport. */
  function playInView(el, tl) {
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) tl.play();
          else tl.pause();
        });
      },
      { rootMargin: "120px" }
    );
    io.observe(el);
  }

  /* One screen slides up over the last, like opening a sheet inside the app. */
  function initDemo() {
    var host = document.querySelector("[data-demo]");
    if (!host) return;
    var shots = host.querySelectorAll(".shot");
    if (shots.length < 2) return;

    var g = window.gsap;
    var z = 1;

    // Clear the CSS fallback transform first, otherwise GSAP stacks on top of it.
    g.set(shots, { y: 0, yPercent: 100, zIndex: 1 });
    g.set(shots[0], { y: 0, yPercent: 0, zIndex: 1 });

    if (!motion) return;

    var tl = g.timeline({ repeat: -1, defaults: { ease: "power3.inOut" } });
    tl.to({}, { duration: 2.4 });

    for (var i = 1; i < shots.length; i++) {
      (function (idx) {
        tl.call(function () {
          g.set(shots[idx], { zIndex: ++z });
        });
        tl.to(shots[idx], { yPercent: 0, duration: 0.85 });
        tl.to({}, { duration: 2.1 });
      })(i);
    }

    tl.call(function () {
      g.set(shots[0], { zIndex: ++z });
    });
    tl.to(shots[0], { yPercent: 0, duration: 0.85 });
    tl.to({}, { duration: 2.4 });

    tl.eventCallback("onRepeat", function () {
      for (var j = 1; j < shots.length; j++) g.set(shots[j], { yPercent: 100 });
    });

    playInView(host, tl);
  }

  /* Two related screens cross-sliding on a slow hold. */
  function initCycles() {
    var hosts = document.querySelectorAll("[data-cycle]");
    if (!hosts.length || !motion) return;
    var g = window.gsap;

    Array.prototype.forEach.call(hosts, function (host, n) {
      var shots = host.querySelectorAll(".shot");
      if (shots.length < 2) return;

      g.set(shots, { y: 0, yPercent: 100, zIndex: 1 });
      g.set(shots[0], { y: 0, yPercent: 0, zIndex: 1 });

      var z = 1;
      var tl = g.timeline({ repeat: -1, delay: 1.2 + n * 0.9 });
      tl.to({}, { duration: 3.4 });
      for (var i = 1; i < shots.length; i++) {
        (function (idx) {
          tl.call(function () {
            g.set(shots[idx], { zIndex: ++z });
          });
          tl.to(shots[idx], { yPercent: 0, duration: 0.7, ease: "power3.inOut" });
          tl.to({}, { duration: 3.4 });
        })(i);
      }
      /* The first shot has to be sent back below before it returns, otherwise
         the loop closes with a visible cut instead of a push. */
      tl.call(function () {
        g.set(shots[0], { zIndex: ++z, yPercent: 100 });
        g.to(shots[0], { yPercent: 0, duration: 0.7, ease: "power3.inOut" });
      });
      tl.to({}, { duration: 3.4 });
      tl.eventCallback("onRepeat", function () {
        for (var j = 1; j < shots.length; j++) g.set(shots[j], { yPercent: 100 });
      });

      playInView(host, tl);
    });
  }

    /* ---------- Preloader ---------- */
  function initPreload() {
    var el = document.querySelector("[data-preload]");
    if (!el) return;
    var start = Date.now();

    function done() {
      var wait = Math.max(0, 300 - (Date.now() - start));
      window.setTimeout(function () {
        el.classList.add("is-done");
        window.setTimeout(function () {
          el.remove();
        }, 420);
      }, wait);
    }

    if (document.readyState === "complete") done();
    else window.addEventListener("load", done, { once: true });
  }

  /* Photos are optional: the slot checks for the file first, so a missing
     portrait falls back to the initials instead of a broken image. */
  function initTeamPhotos() {
    var slots = document.querySelectorAll("[data-photo]");
    Array.prototype.forEach.call(slots, function (el) {
      var url = el.getAttribute("data-photo");
      fetch(url, { method: "HEAD" })
        .then(function (res) {
          if (!res.ok) return;
          var abs = new URL(url, window.location.href).href;
          el.style.setProperty("--photo", 'url("' + abs + '")');
          el.classList.add("has-photo");
        })
        .catch(function () {});
    });
  }

  /* The phone drifts a little against the scroll, which gives the hero depth
     without mounting anything heavy. */
  function initHeroParallax() {
    if (!motion) return;
    var g = window.gsap;
    var hero = document.querySelector(".hero");
    var phone = document.querySelector(".hero-visual");
    if (!g || !hero || !phone) return;

    var top = hero.offsetTop;
    var span = Math.max(1, hero.offsetHeight);

    function apply() {
      var p = Math.min(1, Math.max(0, (window.pageYOffset - top) / span));
      g.set(phone, { yPercent: -6 * p });
    }

    function onScroll() {
      apply();
    }

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () {
      top = hero.offsetTop;
      span = Math.max(1, hero.offsetHeight);
      apply();
    }, { passive: true });
  }

/* The notification acts out one loop: it pops in beside the phone, the
     answer is tapped, the card folds into the calm session, then it clears. */
  function initNotif() {
    var host = document.querySelector("[data-notif]");
    if (!host || !motion) return;

    var g = window.gsap;
    var card = host.querySelector(".notif-card");
    var acts = host.querySelector(".notif-actions");
    var chips = host.querySelectorAll(".notif-chip");
    var m1 = host.querySelector(".m1");
    var m2 = host.querySelector(".m2");
    var time = host.querySelector(".notif-time");
    var bar = host.querySelector(".notif-bar i");

    function foldedHeight() {
      var prev = acts.style.display;
      acts.style.display = "none";
      var px = card.offsetHeight;
      acts.style.display = prev;
      return px;
    }

    function reset() {
      g.set(card, { height: "auto" });
      g.set(acts, { opacity: 1, y: 0 });
      g.set(chips, { scale: 1, clearProps: "backgroundColor" });
      g.set(m1, { opacity: 1 });
      g.set(m2, { opacity: 0 });
      g.set(bar, { scaleX: 0 });
      time.textContent = "now";
    }

    var tl = g.timeline({ repeat: -1, delay: 1 });
    tl.call(reset);
    tl.fromTo(
      host,
      { y: 18, opacity: 0, scale: 0.95 },
      { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: "power3.out" }
    );
    tl.to({}, { duration: 1.4 });

    /* the tap */
    tl.to(chips[0], { scale: 0.93, duration: 0.1, ease: "power2.in" });
    tl.to(chips[0], { scale: 1, duration: 0.26, ease: "back.out(2.6)" });

    /* the card answers back: chips fold away, the session starts */
    tl.to(acts, { opacity: 0, y: 6, duration: 0.22, ease: "power2.in" }, "<");
    tl.to(card, { height: foldedHeight, duration: 0.38, ease: "power2.inOut" }, "<");
    tl.to(m1, { opacity: 0, duration: 0.16 }, "<");
    tl.to(m2, { opacity: 1, duration: 0.3 }, "<0.1");
    tl.call(function () {
      time.textContent = "1 min";
    }, null, "<");
    tl.to(bar, { scaleX: 1, duration: 1.9, ease: "none" }, "<");

    tl.to({}, { duration: 1.4 });
    tl.to(host, { y: -14, opacity: 0, scale: 0.98, duration: 0.42, ease: "power2.in" });
    tl.to({}, { duration: 0.5 });
  }

  /* ---------- Help Ladder ---------- */

  function initLadder() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.rung[role="tab"]'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('.level[role="tabpanel"]'));
    if (!tabs.length || tabs.length !== panels.length) return;
    var g = window.gsap;

    function select(index, moveFocus) {
      var current = panels.filter(function (p) {
        return p.classList.contains("is-active");
      })[0];
      if (current === panels[index]) {
        if (moveFocus) tabs[index].focus();
        return;
      }

      tabs.forEach(function (tab, i) {
        var on = i === index;
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
      });

      panels.forEach(function (panel, i) {
        panel.classList.toggle("is-active", i === index);
      });

      var incoming = panels[index];
      if (motion) {
        var devices = incoming.querySelectorAll(".device");
        var lines = incoming.querySelectorAll(".level-what, .level-trigger");
        g.killTweensOf(devices);
        g.killTweensOf(lines);
        g.fromTo(
          devices,
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", stagger: 0.08, overwrite: true }
        );
        g.fromTo(
          lines,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, ease: "power2.out", stagger: 0.06, overwrite: true }
        );
      }

      if (moveFocus) tabs[index].focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        select(i, false);
      });
      tab.addEventListener("keydown", function (event) {
        var key = event.key;
        var next = -1;
        if (key === "ArrowLeft" || key === "ArrowUp") next = i === 0 ? tabs.length - 1 : i - 1;
        else if (key === "ArrowRight" || key === "ArrowDown")
          next = i === tabs.length - 1 ? 0 : i + 1;
        else if (key === "Home") next = 0;
        else if (key === "End") next = tabs.length - 1;
        if (next < 0) return;
        event.preventDefault();
        select(next, true);
      });
    });
  }

  /* ---------- mascots ---------- */

  function initMascots() {
    var buttons = Array.prototype.slice.call(document.querySelectorAll(".mascot"));
    buttons.forEach(function (button) {
      var img = button.querySelector("img[data-swap]");
      if (!img) return;
      var still = img.getAttribute("src");
      var moving = img.getAttribute("data-swap");
      var pressed = false;

      function show(animated) {
        if (reduce.matches) animated = false;
        var wanted = animated ? moving : still;
        if (img.getAttribute("src") !== wanted) img.setAttribute("src", wanted);
      }

      button.addEventListener("mouseenter", function () {
        show(true);
      });
      button.addEventListener("mouseleave", function () {
        show(pressed);
      });
      button.addEventListener("focus", function () {
        show(true);
      });
      button.addEventListener("blur", function () {
        pressed = false;
        button.setAttribute("aria-pressed", "false");
        show(false);
      });
      button.addEventListener("click", function () {
        pressed = !pressed;
        button.setAttribute("aria-pressed", pressed ? "true" : "false");
        show(pressed);
      });
    });
  }

  /* Reduced motion: every animated mascot falls back to its still pose. */
  function settleMascots() {
    var images = Array.prototype.slice.call(
      document.querySelectorAll('img[src*="assets/mascots/animated/"]')
    );
    images.forEach(function (img) {
      var current = img.getAttribute("src");
      if (reduce.matches) {
        img.dataset.animated = current;
        img.setAttribute("src", current.replace("/animated/", "/static/"));
      } else if (img.dataset.animated) {
        img.setAttribute("src", img.dataset.animated);
      }
    });
  }

  /* ---------- scroll motion ---------- */

  function initScrollMotion() {
    if (!motion) return;
    var g = window.gsap;
    var vh = window.innerHeight;
    var EASE = "power3.out";
    var RISE = { y: 26, duration: 0.72, ease: EASE };

    /* Nothing is hidden until we know it is off screen, so a failed script or a
       short page never leaves a blank block behind. */
    function hideIfBelow(el) {
      var box = el.getBoundingClientRect();
      return box.height > 4 && box.top > vh * 0.92;
    }

    function rise(el) {
      if (!hideIfBelow(el)) return;
      g.set(el, { y: RISE.y, opacity: 0 });
      onceInView(
        el,
        function () {
          g.to(el, { y: 0, opacity: 1, duration: RISE.duration, ease: RISE.ease, overwrite: true });
        },
        "0px 0px -12% 0px"
      );
    }

    /* Groups keep a stagger, everything else rises on its own. */
    g.utils.toArray("[data-stagger]").forEach(function (group) {
      if (!hideIfBelow(group)) return;
      var kids = g.utils.toArray(group.children);
      g.set(kids, { y: 22, opacity: 0 });
      onceInView(
        group,
        function () {
          g.to(kids, {
            y: 0,
            opacity: 1,
            duration: 0.68,
            ease: EASE,
            stagger: 0.08,
            overwrite: true
          });
        },
        "0px 0px -12% 0px"
      );
    });

    /* Every block of every section after the hero. One rule, so no section is
       left out and none of them animate twice. */
    g.utils.toArray("main > section").forEach(function (section) {
      if (section.classList.contains("hero")) return;
      g.utils.toArray(section.querySelectorAll(".wrap > *")).forEach(function (block) {
        if (block.hasAttribute("data-stagger")) return;
        if (block.classList.contains("faq-list")) return;
        rise(block);
      });
    });

    /* The FAQ rows come in one after another, since they are the only list that
       sits inside a single block. */
    g.utils.toArray(".faq-list > *").forEach(function (row) {
      rise(row);
    });
  }

  /* ---------- boot ---------- */

  document.addEventListener("DOMContentLoaded", function () {
    wireLinks();
    initTeamPhotos();
    initPreload();
    initHeader();
    initMiniScreens();
    initHeroParallax();
    initDemo();
    initCycles();
    initNotif();
    initLadder();
    initMascots();
    settleMascots();
    initScrollMotion();

    // If the OS switches to reduced motion while the page is open, stop and reset.
    reduce.addEventListener("change", function () {
      window.location.reload();
    });
  });
})();
