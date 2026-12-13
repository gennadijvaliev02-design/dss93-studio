/* ==========================================================================
   DSS93 STUDIO — UI Interactions
   1. Touch & Pointer Smooth Before / After Slider with Demo Sweep
   2. One-Shot IntersectionObserver Scroll Reveal
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Scroll Reveal (One-Shot)
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -28px 0px"
      }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     2. Interactive Before / After Slider (GPU clip-path + rAF + Pointer Events)
     ------------------------------------------------------------------------ */
  function initBeforeAfterSlider() {
    const slider = document.getElementById("baSlider");
    if (!slider) return;

    const MIN_POS = 8;
    const MAX_POS = 92;

    let currentPos = 50;
    let targetPos = 50;
    let isDragging = false;
    let rafId = null;
    let demoRafId = null;
    let demoPlayed = false;

    function clamp(value) {
      return Math.min(MAX_POS, Math.max(MIN_POS, value));
    }

    function applyPos(percent) {
      currentPos = clamp(percent);
      slider.style.setProperty("--pos", currentPos.toFixed(2) + "%");
      slider.setAttribute("aria-valuenow", String(Math.round(currentPos)));
    }

    function scheduleRender() {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        applyPos(targetPos);
      });
    }

    function cancelDemo() {
      if (demoRafId !== null) {
        cancelAnimationFrame(demoRafId);
        demoRafId = null;
      }
      demoPlayed = true;
    }

    function updateFromClientX(clientX) {
      const rect = slider.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      targetPos = clamp(pct);
      scheduleRender();
    }

    slider.addEventListener("pointerdown", (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      cancelDemo();
      isDragging = true;
      slider.classList.add("is-dragging");
      if (slider.setPointerCapture) {
        try {
          slider.setPointerCapture(event.pointerId);
        } catch (err) {
          // Ignore synthetic pointer events
        }
      }
      updateFromClientX(event.clientX);
    });

    slider.addEventListener("pointermove", (event) => {
      if (!isDragging) return;
      updateFromClientX(event.clientX);
    });

    function endDrag(event) {
      if (!isDragging) return;
      isDragging = false;
      slider.classList.remove("is-dragging");
      if (slider.releasePointerCapture && event && event.pointerId !== undefined) {
        try {
          slider.releasePointerCapture(event.pointerId);
        } catch (err) {
          // Ignore if already released
        }
      }
    }

    slider.addEventListener("pointerup", endDrag);
    slider.addEventListener("pointercancel", endDrag);

    // Keyboard Accessibility
    slider.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 10 : 4;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        cancelDemo();
        applyPos(currentPos - step);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        cancelDemo();
        applyPos(currentPos + step);
      } else if (event.key === "Home") {
        event.preventDefault();
        cancelDemo();
        applyPos(MIN_POS);
      } else if (event.key === "End") {
        event.preventDefault();
        cancelDemo();
        applyPos(MAX_POS);
      }
    });

    // Subtle One-Shot Demo Sweep on First Viewport Entry (50% -> 35% -> 50%)
    function playDemoSweep() {
      if (demoPlayed || prefersReducedMotion) return;
      demoPlayed = true;

      const duration = 1150;
      const startTime = performance.now();

      function tick(now) {
        if (isDragging) return;
        const t = Math.min(1, (now - startTime) / duration);
        // Smooth sine wave dip of -15% and gentle return to center
        const offset = -15 * Math.sin(t * Math.PI);
        applyPos(50 + offset);

        if (t < 1) {
          demoRafId = requestAnimationFrame(tick);
        } else {
          demoRafId = null;
          applyPos(50);
        }
      }

      demoRafId = requestAnimationFrame(tick);
    }

    if ("IntersectionObserver" in window && !prefersReducedMotion) {
      const sliderObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !demoPlayed) {
              setTimeout(playDemoSweep, 260);
              sliderObserver.unobserve(slider);
            }
          });
        },
        { threshold: 0.55 }
      );
      sliderObserver.observe(slider);
    }

    applyPos(50);
  }

  // Boot
  initScrollReveal();
  initBeforeAfterSlider();
})();
