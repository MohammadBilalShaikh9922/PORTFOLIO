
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
    menuToggle?.setAttribute("aria-expanded", String(Boolean(isOpen)));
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
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) {
      closeMenu();
    }
  });


  /* =====================================================
     2. INTERACTIVE SKILLS EXPLORER
  ===================================================== */

  const skillTabs = document.querySelectorAll(".skill-tab");
  const skillPanels = document.querySelectorAll(".skill-panel");

  function activateSkill(selectedSkill) {
    skillTabs.forEach(tab => {
      const isActive = tab.dataset.skill === selectedSkill;

      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    skillPanels.forEach(panel => {
      const isActive = panel.dataset.panel === selectedSkill;

      panel.classList.toggle("active", isActive);
      panel.hidden = !isActive;
    });
  }

  skillTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      activateSkill(tab.dataset.skill);
    });
  });

  // Ensure the first skill category is active on page load.
  const initiallyActiveTab =
    document.querySelector(".skill-tab.active") || skillTabs[0];

  if (initiallyActiveTab) {
    activateSkill(initiallyActiveTab.dataset.skill);
  }


  /* =====================================================
     3. CERTIFICATE DATA AND GALLERY
  ===================================================== */

  const certificateGrid =
    document.getElementById("certificate-grid");

  const certificateCount =
    document.querySelector(".certificate-count");

  const certificateViewport =
    document.getElementById("certificate-viewport");

  const previousButton =
    document.getElementById("certificate-prev");

  const nextButton =
    document.getElementById("certificate-next");

  const progressBar =
    document.getElementById("certificate-progress-bar");

  const progressContainer =
    document.querySelector(".certificate-progress");

  const positionLabel =
    document.getElementById("certificate-position");

  let certificateCards = [];
  let currentCertificate = 0;

  let isDragging = false;
  let dragStartX = 0;
  let dragStartScroll = 0;
  let dragDistance = 0;
  let suppressNextClick = false;

  let scrollTimeout = null;
  let carouselInitialized = false;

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
      const response = await fetch(
        "/assets/assets/certificates.json",
        { cache: "no-cache" }
      );

      if (!response.ok) {
        throw new Error(
          `Certificate request failed: ${response.status}`
        );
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

        if (!title || !filePath || !previewPath) {
          console.warn(
            "Skipping invalid certificate entry:",
            certificate
          );
          return;
        }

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
        throw new Error(
          "No valid certificate cards could be displayed."
        );
      }

      if (certificateCount) {
        certificateCount.textContent =
          `${certificateCards.length} CERTIFICATES`;
      }

      if (positionLabel) {
        positionLabel.textContent =
          `01 / ${String(certificateCards.length).padStart(2, "0")}`;
      }

      if (progressContainer) {
        progressContainer.setAttribute(
          "aria-valuemax",
          String(certificateCards.length)
        );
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

      if (positionLabel) {
        positionLabel.textContent = "00 / 00";
      }

      if (previousButton) previousButton.disabled = true;
      if (nextButton) nextButton.disabled = true;
    }
  }


  /* =====================================================
     4. CERTIFICATE CAROUSEL
  ===================================================== */

  function initializeCertificateCarousel() {
    if (
      !certificateViewport ||
      !certificateCards.length ||
      carouselInitialized
    ) {
      return;
    }

    carouselInitialized = true;
    currentCertificate = 0;

    updateCertificateCarousel();

    previousButton?.addEventListener("click", () => {
      showCertificate(currentCertificate - 1);
    });

    nextButton?.addEventListener("click", () => {
      showCertificate(currentCertificate + 1);
    });

    // Keyboard navigation.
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

    // Update active certificate when the user scrolls or swipes.
    certificateViewport.addEventListener(
      "scroll",
      () => {
        clearTimeout(scrollTimeout);

        scrollTimeout = setTimeout(() => {
          updateCurrentFromScroll();
        }, 80);
      },
      { passive: true }
    );

    // Desktop mouse dragging.
    certificateViewport.addEventListener("pointerdown", event => {
      if (event.pointerType !== "mouse" || event.button !== 0) {
        return;
      }

      isDragging = true;
      dragDistance = 0;
      dragStartX = event.clientX;
      dragStartScroll = certificateViewport.scrollLeft;

      certificateViewport.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", event => {
      if (!isDragging) return;

      const distance = event.clientX - dragStartX;

      dragDistance = Math.max(
        dragDistance,
        Math.abs(distance)
      );

      certificateViewport.scrollLeft =
        dragStartScroll - distance;
    });

    const stopDragging = () => {
      if (!isDragging) return;

      isDragging = false;

      certificateViewport.classList.remove("is-dragging");

      if (dragDistance > 5) {
        suppressNextClick = true;
        updateCurrentFromScroll();
      }
    };

    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);

    // Prevent accidental opening of a certificate after dragging.
    certificateViewport.addEventListener(
      "click",
      event => {
        if (suppressNextClick) {
          event.preventDefault();
          event.stopPropagation();
          suppressNextClick = false;
        }
      },
      true
    );

    // Keep the active certificate correctly positioned after resizing.
    window.addEventListener("resize", () => {
      showCertificate(currentCertificate, "auto");
    });
  }


  function showCertificate(index, behavior) {
    if (!certificateCards.length || !certificateViewport) {
      return;
    }

    currentCertificate = Math.max(
      0,
      Math.min(index, certificateCards.length - 1)
    );

    const card = certificateCards[currentCertificate];

    const cardRect = card.getBoundingClientRect();
    const viewportRect = certificateViewport.getBoundingClientRect();

    const cardLeft =
      cardRect.left -
      viewportRect.left +
      certificateViewport.scrollLeft;

    const centeredPosition =
      cardLeft -
      (certificateViewport.clientWidth - card.clientWidth) / 2;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    certificateViewport.scrollTo({
      left: Math.max(0, centeredPosition),
      behavior: behavior || (reducedMotion ? "auto" : "smooth")
    });

    updateCertificateCarousel();
  }


  function updateCurrentFromScroll() {
    if (
      !certificateCards.length ||
      !certificateViewport
    ) {
      return;
    }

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
      const progress =
        ((currentCertificate + 1) / total) * 100;

      progressBar.style.width = `${progress}%`;
    }

    if (progressContainer) {
      progressContainer.setAttribute(
        "aria-valuenow",
        String(currentCertificate + 1)
      );
    }

    if (previousButton) {
      previousButton.disabled = currentCertificate === 0;
    }

    if (nextButton) {
      nextButton.disabled =
        currentCertificate === total - 1;
    }

    certificateCards.forEach((card, index) => {
      card.classList.toggle(
        "is-active",
        index === currentCertificate
      );
    });
  }


  loadCertificates();


  /* =====================================================
     5. SCROLL REVEAL ANIMATIONS
  ===================================================== */

  const revealElements =
    document.querySelectorAll(".reveal");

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

    backTop.classList.toggle(
      "visible",
      window.scrollY > 450
    );
  };

  window.addEventListener(
    "scroll",
    updateBackTop,
    { passive: true }
  );

  updateBackTop();

  backTop?.addEventListener("click", event => {
    event.preventDefault();

    window.scrollTo({
      top: 0,
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "auto"
        : "smooth"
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

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start"
      });
    });
  });


  /* =====================================================
     10. REDUCED MOTION SUPPORT
  ===================================================== */

  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.documentElement.classList.add("reduced-motion");
  }

});
