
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

  nav?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", event => {
    if (
      nav?.classList.contains("open") &&
      !nav.contains(event.target) &&
      !menuToggle?.contains(event.target)
    ) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", event => {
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

  skillTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const selectedSkill = tab.dataset.skill;

      skillTabs.forEach(item => {
        const active = item === tab;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
      });

      skillPanels.forEach(panel => {
        const active = panel.dataset.panel === selectedSkill;
        panel.classList.toggle("active", active);
        panel.hidden = !active;
      });
    });
  });


  /* =====================================================
     3. CERTIFICATE DATA AND GALLERY
  ===================================================== */

  const certificateGrid = document.getElementById("certificate-grid");
  const certificateCount = document.querySelector(".certificate-count");
  const certificateViewport = document.getElementById("certificate-viewport");
  const previousButton = document.getElementById("certificate-prev");
  const nextButton = document.getElementById("certificate-next");
  const progressBar = document.getElementById("certificate-progress-bar");
  const positionLabel = document.getElementById("certificate-position");

  let certificateCards = [];
  let currentCertificate = 0;

  const escapeHTML = value => {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  };

  const safeAssetPath = path => {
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
        throw new Error(`Certificate request failed: ${response.status}`);
      }

      const certificates = await response.json();

      if (!Array.isArray(certificates) || certificates.length === 0) {
        throw new Error("No certificates found.");
      }

      certificateGrid.innerHTML = "";

      certificates.forEach(certificate => {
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
              draggable="false"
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

      certificateCards = Array.from(
        certificateGrid.querySelectorAll(".certificate-card")
      );

      if (!certificateCards.length) {
        throw new Error("No valid certificate cards could be displayed.");
      }

      if (certificateCount) {
        certificateCount.textContent =
          `${certificateCards.length} CERTIFICATES`;
      }

      initializeCertificateCarousel();

    } catch (error) {
      console.error("Certificate gallery error:", error);

      certificateGrid.innerHTML = `
        <p class="certificate-loading">
          Unable to load certificates. Please check
          assets/assets/certificates.json and the certificate files.
        </p>
      `;
    }
  }


  /* =====================================================
     4. CERTIFICATE CAROUSEL
  ===================================================== */

  function initializeCertificateCarousel() {
    if (!certificateViewport || !certificateCards.length) return;

    currentCertificate = 0;

    updateCertificateCarousel();

    previousButton?.addEventListener("click", () => {
      showCertificate(currentCertificate - 1);
    });

    nextButton?.addEventListener("click", () => {
      showCertificate(currentCertificate + 1);
    });

    certificateViewport.addEventListener("keydown", event => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        showCertificate(currentCertificate + 1);
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showCertificate(currentCertificate - 1);
      }
    });

    let scrollTimeout;

    certificateViewport.addEventListener("scroll", () => {
      clearTimeout(scrollTimeout);

      scrollTimeout = setTimeout(() => {
        updateCurrentFromScroll();
      }, 80);
    }, { passive: true });

    // Mouse dragging on desktop

    let isDragging = false;
    let startX = 0;
    let startScrollLeft = 0;
    let dragDistance = 0;

    certificateViewport.addEventListener("pointerdown", event => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;

      isDragging = true;
      dragDistance = 0;
      startX = event.clientX;
      startScrollLeft = certificateViewport.scrollLeft;

      certificateViewport.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", event => {
      if (!isDragging) return;

      const distance = event.clientX - startX;
      dragDistance = Math.max(dragDistance, Math.abs(distance));

      certificateViewport.scrollLeft =
        startScrollLeft - distance;
    });

    window.addEventListener("pointerup", () => {
      if (!isDragging) return;

      isDragging = false;
      certificateViewport.classList.remove("is-dragging");

      if (dragDistance > 5) {
        updateCurrentFromScroll();
      }
    });

    certificateViewport.addEventListener("click", event => {
      if (dragDistance > 5) {
        event.preventDefault();
        event.stopPropagation();
      }

      dragDistance = 0;
    }, true);

    window.addEventListener("resize", () => {
      updateCertificateCarousel();
    });
  }


  function showCertificate(index) {
    if (!certificateCards.length) return;

    currentCertificate = Math.max(
      0,
      Math.min(index, certificateCards.length - 1)
    );

    const card = certificateCards[currentCertificate];

    certificateViewport.scrollTo({
      left: card.offsetLeft - certificateViewport.offsetLeft,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth"
    });

    updateCertificateCarousel();
  }


  function updateCurrentFromScroll() {
    if (!certificateCards.length) return;

    const viewportCenter =
      certificateViewport.getBoundingClientRect().left +
      certificateViewport.clientWidth / 2;

    let closestIndex = 0;
    let closestDistance = Infinity;

    certificateCards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const distance = Math.abs(viewportCenter - cardCenter);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    currentCertificate = closestIndex;
    updateCertificateCarousel();
  }


  function updateCertificateCarousel() {
    if (!certificateCards.length) return;

    const total = certificateCards.length;

    if (positionLabel) {
      positionLabel.textContent =
        `${String(currentCertificate + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    }

    if (progressBar) {
      progressBar.style.width =
        `${((currentCertificate + 1) / total) * 100}%`;
    }

    if (previousButton) {
      previousButton.disabled = currentCertificate === 0;
    }

    if (nextButton) {
      nextButton.disabled = currentCertificate === total - 1;
    }

    certificateCards.forEach((card, index) => {
      card.classList.toggle("is-active", index === currentCertificate);
    });
  }

  loadCertificates();


  /* =====================================================
     5. SCROLL REVEAL ANIMATIONS
  ===================================================== */

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(element => {
      element.classList.add("visible");
    });
  }


  /* =====================================================
     6. BACK TO TOP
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

  backTop?.addEventListener("click", event => {
    event.preventDefault();

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });


  /* =====================================================
     7. AUTOMATIC FOOTER YEAR
  ===================================================== */

  document.querySelectorAll("#year").forEach(element => {
    element.textContent = new Date().getFullYear();
  });


  /* =====================================================
     8. INFINITE MARQUEE
  ===================================================== */

  document.querySelectorAll(".marquee-track").forEach(track => {
    if (track.dataset.duplicated === "true") return;

    track.innerHTML += track.innerHTML;
    track.dataset.duplicated = "true";
  });


  /* =====================================================
     9. SMOOTH INTERNAL NAVIGATION
  ===================================================== */

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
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
     10. REDUCED MOTION SUPPORT
  ===================================================== */

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("reduced-motion");
  }

});
