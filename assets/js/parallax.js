(function () {
  "use strict";

  /* ================================================================
     PARALLAX SCROLLING
     GSAP ScrollTrigger + Lenis smooth scrolling, adapted from the
     Osmo "Parallax" component (osmo.supply) for this vanilla site.

     Layered depth on the hero (each layer moves at its own speed as
     the hero scrolls away), plus a gentle image drift inside each
     project screenshot frame. No content is added or changed.

     Skipped entirely when the visitor prefers reduced motion, or if
     the libraries failed to load, so the page always works without it.
  ================================================================= */

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (
    prefersReducedMotion ||
    typeof window.gsap === "undefined" ||
    typeof window.ScrollTrigger === "undefined"
  ) {
    return;
  }

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add("has-parallax");


  /* ----------------------------------------------------------------
     Smooth scrolling (Lenis), driven by the GSAP ticker so
     ScrollTrigger and the scroll position stay in sync.
  ---------------------------------------------------------------- */
  var lenis = null;

  if (typeof window.Lenis !== "undefined") {
    lenis = new window.Lenis();

    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add(function (time) {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    /* In-page links (#projects, #contact, …) glide with Lenis
       instead of fighting it with native smooth scrolling. */
    document.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="#"]');

      if (!link) {
        return;
      }

      var hash = link.getAttribute("href");

      if (hash.length < 2) {
        return;
      }

      var target = document.getElementById(hash.slice(1));

      if (!target) {
        return;
      }

      event.preventDefault();
      lenis.scrollTo(target);

      if (history.pushState) {
        history.pushState(null, "", hash);
      }
    });
  }


  /* ----------------------------------------------------------------
     Hero: layered parallax.
     As the hero scrolls out of view, each layer moves at a different
     rate: the circle lags furthest behind, the portrait and the text
     columns follow, and the floating card rises ahead of them (same
     timeline pattern as the original component).
  ---------------------------------------------------------------- */
  var hero = document.querySelector(".hero");

  if (hero) {
    var heroTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: "0% 0%",
        end: "100% 0%",
        scrub: 0
      }
    });

    var heroLayers = [
      { selector: ".hero__sun", yPercent: 28 },
      { selector: ".hero__photo", yPercent: 12 },
      { selector: ".hero__photo img", yPercent: -10 },
      { selector: ".hero__copy", yPercent: 18, wideOnly: true },
      { selector: ".hero__headline", yPercent: 8, wideOnly: true },
      { selector: ".hero__card", yPercent: -45 }
    ];

    /* On phones the hero is one stacked column, so moving the text
       would push it into the stats row; keep it to the visual layers. */
    var isNarrow = window.matchMedia("(max-width: 720px)").matches;

    heroLayers = heroLayers.filter(function (layer) {
      return !(isNarrow && layer.wideOnly);
    });

    heroLayers.forEach(function (layer, index) {
      var elements = hero.querySelectorAll(layer.selector);

      if (!elements.length) {
        return;
      }

      heroTimeline.to(
        elements,
        { yPercent: layer.yPercent, ease: "none" },
        index === 0 ? 0 : "<"
      );
    });
  }


  /* ----------------------------------------------------------------
     Project screenshots: the image drifts inside its frame while
     the card passes through the viewport.
  ---------------------------------------------------------------- */
  document
    .querySelectorAll(".project-card__media img")
    .forEach(function (img) {
      gsap.fromTo(
        img,
        { yPercent: -6, scale: 1.15 },
        {
          yPercent: 6,
          scale: 1.15,
          ease: "none",
          scrollTrigger: {
            trigger: img.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: 0
          }
        }
      );
    });


  /* Images load lazily, so re-measure once everything has settled. */
  window.addEventListener("load", function () {
    ScrollTrigger.refresh();
  });

})();
