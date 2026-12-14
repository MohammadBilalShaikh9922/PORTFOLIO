
document.addEventListener("DOMContentLoaded", () => {
  /* =====================================================
     1. MOBILE NAVIGATION
  ===================================================== */

  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");

  const closeMenu = () => {
    nav?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = nav?.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
  });

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (
      nav?.classList.contains("open") &&
      !nav.contains(event.target) &&
      !menuToggle?.contains(event.target)
    ) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
  });


  /* =====================================================
     2. INTERACTIVE SKILLS EXPLORER
  ===================================================== */

  const skillTabs = document.querySelectorAll(".skill-tab");
  const skillPanels = document.querySelectorAll(".skill-panel");

  skillTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const selectedSkill = tab.dataset.skill;

      skillTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
      });

      skillPanels.forEach((panel) => {
        const active = panel.dataset.panel === selectedSkill;
        panel.classList.toggle("active", active);
        panel.hidden = !active;
      });
    });
  });


  /* =====================================================
     3. CERTIFICATE GALLERY
  ===================================================== */

  const certificateGrid = document.getElementById("certificate-grid");
  const certificateCount = document.querySelector(".certificate-count");

  const escapeHTML = (value) => {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      };

      return entities[character];
    });
  };

  const safeAssetPath = (path) => {
    const value = String(path ?? "").replace(/\\/g, "/");

    if (
      !value ||
      value.startsWith("/") ||
      value.includes("..") ||
      !/^[a-zA-Z0-9_./-]+$/.test(value)
    ) {
      return "";
    }

    return `assets/assets/${value}`;
  };

  async function loadCertificates() {
    if (!certificateGrid) return;

    try {
      const response = await fetch("/assets/assets/certificates.json", {
        cache: "no-cache"
      });

      if (!response.ok) {
        throw new Error(`Certificate data request failed: ${response.status}`);
      }

      const certificates = await response.json();

      if (!Array.isArray(certificates) || certificates.length === 0) {
        throw new Error("No certificates were found in certificates.json.");
      }

      certificateGrid.innerHTML = "";

      certificates.forEach((certificate) => {
        const title = escapeHTML(certificate.title);
        const issuer = escapeHTML(certificate.issuer);
        const filePath = safeAssetPath(certificate.file);
        const previewPath = safeAssetPath(certificate.preview);

        if (!title || !filePath || !previewPath) return;

        const card = document.createElement("article");
        card.className = "certificate-card";

        card.innerHTML = `
          <a
            class="certificate-preview-link"
            href="${filePath}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open certificate: ${title}"
          >
            <img
              src="${previewPath}"
              alt="Certificate preview: ${title}"
              loading="lazy"
            >
          </a>

          <div class="certificate-card-body">
            <p class="certificate-issuer">${issuer}</p>

            <h4>${title}</h4>

            <a
              class="certificate-view-link"
              href="${filePath}"
              target="_blank"
              rel="noopener noreferrer"
            >
              View Certificate <span aria-hidden="true">↗</span>
            </a>
          </div>
        `;

        certificateGrid.appendChild(card);
      });

      const displayedCount = certificateGrid.children.length;

      if (displayedCount === 0) {
        throw new Error("Certificate entries could not be displayed.");
      }

      if (certificateCount) {
        certificateCount.textContent =
          `${displayedCount} CERTIFICATES`;
      }

    } catch (error) {
      console.error("Certificate gallery error:", error);

      certificateGrid.innerHTML = `
        <p class="certificate-loading">
          Certificates could not be loaded. Please check that
          <strong>assets/assets/certificates.json</strong>
          and the certificate files are uploaded correctly.
        </p>
      `;
    }
  }

  loadCertificates();


  /* =====================================================
     4. SCROLL REVEAL ANIMATIONS
  ===================================================== */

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
        threshold: 0.12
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


  /* =====================================================
     5. BACK TO TOP BUTTON
  ===================================================== */

  const backTop = document.querySelector(".back-top");

  const updateBackTop = () => {
    if (!backTop) return;

    backTop.classList.toggle("visible", window.scrollY > 450);
  };

  window.addEventListener("scroll", updateBackTop, {
    passive: true
  });

  updateBackTop();

  backTop?.addEventListener("click", (event) => {
    event.preventDefault();

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });


  /* =====================================================
     6. AUTOMATIC FOOTER YEAR
  ===================================================== */

  const yearElements = document.querySelectorAll("#year");

  yearElements.forEach((element) => {
    element.textContent = new Date().getFullYear();
  });


  /* =====================================================
     7. INFINITE MARQUEE
  ===================================================== */

  document.querySelectorAll(".marquee-track").forEach((track) => {
    if (track.dataset.duplicated === "true") return;

    const originalContent = track.innerHTML;
    track.innerHTML += originalContent;
    track.dataset.duplicated = "true";
  });


  /* =====================================================
     8. SMOOTH INTERNAL NAVIGATION
  ===================================================== */

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });


  /* =====================================================
     9. REDUCED MOTION SUPPORT
  ===================================================== */

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  if (prefersReducedMotion.matches) {
    document.documentElement.classList.add("reduced-motion");
  }
});
