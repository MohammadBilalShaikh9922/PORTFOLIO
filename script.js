
/* =========================================================
   PERSONAL PORTFOLIO
   JavaScript — Navigation, Animations & Interactions
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  const backTop = document.querySelector(".back-top");
  const yearElement = document.getElementById("year");

  /* ---------------------------------------------------------
     1. MOBILE NAVIGATION
  --------------------------------------------------------- */

  const closeMenu = () => {
    if (!menuToggle || !nav) return;

    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("open") &&
        !nav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) {
        closeMenu();
      }
    });
  }

  /* ---------------------------------------------------------
     2. SCROLL REVEAL ANIMATIONS
  --------------------------------------------------------- */

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach((element) => {
      element.classList.add("visible");
    });
  }

  /* ---------------------------------------------------------
     3. BACK TO TOP BUTTON
  --------------------------------------------------------- */

  if (backTop) {
    const updateBackTop = () => {
      backTop.classList.toggle("show", window.scrollY > 600);
    };

    window.addEventListener("scroll", updateBackTop, {
      passive: true
    });

    backTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });

    updateBackTop();
  }

  /* ---------------------------------------------------------
     4. AUTOMATIC FOOTER YEAR
  --------------------------------------------------------- */

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------
     5. TECH MARQUEE
     Duplicate the track content for seamless scrolling.
  --------------------------------------------------------- */

  const marqueeTrack = document.querySelector(".marquee-track");

  if (marqueeTrack && !marqueeTrack.dataset.duplicated) {
    marqueeTrack.innerHTML += marqueeTrack.innerHTML;
    marqueeTrack.dataset.duplicated = "true";
  }

  /* ---------------------------------------------------------
     6. SMOOTH SCROLL FOR INTERNAL LINKS
  --------------------------------------------------------- */

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    });
  });

  /* ---------------------------------------------------------
     7. REDUCED MOTION ACCESSIBILITY
  --------------------------------------------------------- */

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion) {
    document.documentElement.classList.add("reduce-motion");
  }
});
