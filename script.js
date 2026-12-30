document.addEventListener("DOMContentLoaded", () => {

  /* =====================================================
     ROLE-BASED CV DOWNLOAD — ROLE LIST
  ===================================================== */

  const cvDropdown = document.querySelector("#cv-role-dropdown");
  const cvOpenButton = document.querySelector(".download-cv-btn");
  const cvStatus = document.querySelector("#cv-download-status");
  const cvHeroSection = document.querySelector("#home");

  const cvFiles = {
    "ai-ml-engineer": {
      path: "cv-ai-ml-engineer.pdf",
      downloadName: "Mohammad_Bilal_Shaikh_AI_ML_Engineer.pdf"
    },
    "data-analyst": {
      path: "cv-data-analyst.pdf",
      downloadName: "Mohammad_Bilal_Shaikh_Data_Analyst.pdf"
    },
    "data-scientist": {
      path: "cv-data-scientist.pdf",
      downloadName: "Mohammad_Bilal_Shaikh_Data_Scientist.pdf"
    },
    "software-developer": {
      path: "cv-software-developer.pdf",
      downloadName: "Mohammad_Bilal_Shaikh_Software_Developer.pdf"
    },
    "frontend-developer": {
      path: "cv-frontend-developer.pdf",
      downloadName: "Mohammad_Bilal_Shaikh_Frontend_Developer.pdf"
    },
    "general": {
      path: "portfolio.pdf",
      downloadName: "Mohammad_Bilal_Shaikh_Resume.pdf"
    }
  };

  if (cvDropdown && cvOpenButton) {
    const closeCvDropdown = () => {
      cvDropdown.hidden = true;
      cvOpenButton.setAttribute("aria-expanded", "false");
      cvOpenButton.classList.remove("is-expanded");
      if (cvHeroSection) cvHeroSection.classList.remove("cv-dropdown-open");
    };

    const downloadCv = role => {
      const file = cvFiles[role];

      if (!file) {
        if (cvStatus) cvStatus.textContent = "This CV version is not available.";
        return;
      }

      const downloadLink = document.createElement("a");
      downloadLink.href = file.path;
      downloadLink.download = file.downloadName;
      downloadLink.hidden = true;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      downloadLink.remove();

      if (cvStatus) cvStatus.textContent = "Your selected CV download has started.";
      closeCvDropdown();
    };

    cvOpenButton.addEventListener("click", event => {
      event.stopPropagation();
      const shouldOpen = cvDropdown.hidden;
      cvDropdown.hidden = !shouldOpen;
      cvOpenButton.setAttribute("aria-expanded", String(shouldOpen));
      cvOpenButton.classList.toggle("is-expanded", shouldOpen);
      if (cvHeroSection) cvHeroSection.classList.toggle("cv-dropdown-open", shouldOpen);
      if (cvStatus) cvStatus.textContent = "";
    });

    cvDropdown.addEventListener("click", event => {
      event.stopPropagation();
      const roleButton = event.target.closest("[data-cv-role]");
      if (roleButton) downloadCv(roleButton.dataset.cvRole);
    });

    document.addEventListener("click", event => {
      if (!event.target.closest(".cv-download-wrap")) closeCvDropdown();
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeCvDropdown();
    });
  }

  /* =====================================================
     HERO PROFILE CARD — FLIP + DIGITAL CONTACT QR
  ===================================================== */

  const profileCard = document.querySelector("#profile-flip-card");
  const profileQR = document.querySelector("#profile-contact-qr");

  if (profileCard && profileQR) {

    // Professional contact information in vCard format
    const contactCard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:Shaikh;Mohammad Bilal;;;",
      "FN:Mohammad Bilal Shaikh",
      "ORG:Independent",
      "TITLE:AI & Software Developer",
      "TEL;TYPE=CELL:+919922690596",
      "EMAIL:bilalshaikh1339@gmail.com",
      "URL:https://mohammad-bilal-portfolio.onrender.com/",
      "URL:https://github.com/MohammadBilalShaikh9922",
      "URL:https://www.linkedin.com/in/mohammad-bilal-shaikh-2a73b3327",
      "NOTE:AI and Software Developer. Portfolio, GitHub and LinkedIn links included.",
      "END:VCARD"
    ].join("\r\n");

    // Generate the QR code
    profileQR.src =
      "https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&data=" +
      encodeURIComponent(contactCard);

    // Flip the card
    const toggleProfileCard = () => {
      const flipped = profileCard.classList.toggle("is-flipped");
      profileCard.setAttribute("aria-pressed", String(flipped));
    };

    profileCard.addEventListener("click", (event) => {
      // Do not flip when a social link is clicked
      if (event.target.closest("a")) return;

      toggleProfileCard();
    });

    // Keyboard accessibility
    profileCard.addEventListener("keydown", (event) => {
      if (event.target !== profileCard) return;

      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleProfileCard();
      }
    });
  }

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

  const initiallyActiveTab =
    document.querySelector(".skill-tab.active") || skillTabs[0];

  if (initiallyActiveTab) {
    activateSkill(initiallyActiveTab.dataset.skill);
  }


  /* =====================================================
     3. PROJECT SHOWCASE
  ===================================================== */

  const projectSection = document.getElementById("projects");
  const projectFilters = document.querySelectorAll(".project-filter");

  const projectSelectors = Array.from(
    document.querySelectorAll(".project-selector")
  );

    /* PROJECT CARD IMAGES */

  const projectImages = {
    quantuminsight: "assets/projects/1.png",
    resqroute: "assets/projects/2.png",
    kanoon: "assets/projects/3.png",
    finance: "assets/projects/4.png",
    spam: "assets/projects/5.png",
    movie: "assets/projects/6.png",
    student: "assets/projects/7.png",
    salary: "assets/projects/8.png",
    classroom: "assets/projects/9.png",
    fraudguard: "assets/projects/10.png",
    customeriq: "assets/projects/11.png",
    appmarket: "assets/projects/12.png",
    datapilot: "assets/projects/datapilot.svg"
  };

  projectSelectors.forEach((project, index) => {
    const imagePath = projectImages[project.dataset.project];

    if (!imagePath) return;

    // Prevent duplicate images if initialization runs again.
    if (project.querySelector(".project-selector-image")) return;

    const image = document.createElement("img");

    image.className = "project-selector-image";
    image.src = imagePath;
    image.alt = `${project.dataset.title || "Project"} preview`;
    image.loading = index < 3 ? "eager" : "lazy";
    image.decoding = "async";
    image.draggable = false;

    project.prepend(image);
  });

  const projectCategoryNames = {
    ai: "AI & Machine Learning",
    analytics: "Data Analytics & Business Intelligence",
    quantum: "Quantum Computing",
    web: "Web Applications & LegalTech",
    emergency: "Emergency Response & IoT"
  };

  function splitProjectValues(value) {
    return String(value || "")
      .split("|")
      .map(item => item.trim())
      .filter(Boolean);
  }

  const projectDeckGrid =
    document.getElementById("project-selector-grid");

  let projectDetails =
    document.getElementById("project-deck-details");

  if (!projectDetails && projectDeckGrid) {
    projectDetails = document.createElement("section");
    projectDetails.id = "project-deck-details";
    projectDetails.className = "project-deck-details";
    projectDetails.setAttribute("aria-live", "polite");

    projectDeckGrid.insertAdjacentElement(
      "afterend",
      projectDetails
    );
  }

  let activeProject = null;

  function renderSelectedProject(project) {
    if (!project || !projectDetails) return;

    const data = project.dataset;
    const technologies = splitProjectValues(data.tech);
    const features = splitProjectValues(data.features);

    const category =
      projectCategoryNames[data.category] || "Featured Project";

    const validLink =
      /^https?:\/\//i.test(String(data.link || "").trim());

    projectDetails.innerHTML = "";

    const content = document.createElement("div");
    content.className = "project-deck-details-content";

    const categoryLabel = document.createElement("p");
    categoryLabel.className = "project-details-category";
    categoryLabel.textContent = category;

    const title = document.createElement("h3");
    title.className = "project-details-title";
    title.textContent = data.title || "Project";

    const description = document.createElement("p");
    description.className = "project-details-description";
    description.textContent =
      data.description || "Project description coming soon.";

    content.append(categoryLabel, title, description);

    if (features.length) {
      const featureHeading = document.createElement("h4");
      featureHeading.textContent = "Key Features";

      const featureList = document.createElement("ul");
      featureList.className = "project-details-features";

      features.forEach(feature => {
        const item = document.createElement("li");
        item.textContent = feature;
        featureList.appendChild(item);
      });

      content.append(featureHeading, featureList);
    }

    if (technologies.length) {
      const techHeading = document.createElement("h4");
      techHeading.textContent = "Technologies";

      const techList = document.createElement("div");
      techList.className = "project-details-tags";

      technologies.forEach(technology => {
        const tag = document.createElement("span");
        tag.className = "project-tech-tag";
        tag.textContent = technology;
        techList.appendChild(tag);
      });

      content.append(techHeading, techList);
    }

    if (data.status) {
      const status = document.createElement("p");
      status.className = "project-details-status";
      status.textContent = `Status: ${data.status}`;
      content.appendChild(status);
    }

    if (data.note) {
      const note = document.createElement("p");
      note.className = "project-details-note";
      note.textContent = data.note;
      content.appendChild(note);
    }

    if (validLink) {
      const link = document.createElement("a");
      link.className = "project-details-demo";
      link.href = data.link;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = data.linkLabel || "Live Demo ↗";
      content.appendChild(link);
    }

    const validRepository = /^https:\/\//i.test(String(data.repo || "").trim());

    if (validRepository) {
      const repositoryLink = document.createElement("a");
      repositoryLink.className = "project-details-demo";
      repositoryLink.href = data.repo;
      repositoryLink.target = "_blank";
      repositoryLink.rel = "noopener noreferrer";
      repositoryLink.textContent = "VIEW SOURCE CODE ↗";
      content.appendChild(repositoryLink);
    }

    projectDetails.appendChild(content);
  }


  /* =====================================================
     3A. PROJECT CARD NAVIGATION
  ===================================================== */

  const projectDeckPrevious =
    document.getElementById("project-deck-prev");

  const projectDeckNext =
    document.getElementById("project-deck-next");

  const projectDeckCount =
    document.getElementById("project-selector-count");

  function getVisibleProjects() {
    return projectSelectors.filter(project => !project.hidden);
  }

  function updateProjectDeck() {
    const visibleProjects = getVisibleProjects();
    const total = visibleProjects.length;

    if (!total) {
      projectSelectors.forEach(project => {
        project.classList.remove("is-active", "is-prev", "is-next");
        project.classList.add("is-hidden");
        project.setAttribute("aria-current", "false");
        project.tabIndex = -1;
      });

      if (projectDeckCount) {
        projectDeckCount.textContent = "00 PROJECTS";
      }

      if (projectDeckPrevious) projectDeckPrevious.disabled = true;
      if (projectDeckNext) projectDeckNext.disabled = true;
      return;
    }

    let activeIndex = visibleProjects.indexOf(activeProject);
    if (activeIndex < 0) activeIndex = 0;

    const previousIndex = (activeIndex - 1 + total) % total;
    const nextIndex = (activeIndex + 1) % total;
    const visibleSet = new Set(visibleProjects);

    // First clear every card, including cards from other categories.
    // This prevents stale side cards from remaining on screen after filtering.
    projectSelectors.forEach(project => {
      if (!visibleSet.has(project)) {
        project.classList.remove("is-active", "is-prev", "is-next");
        project.classList.add("is-hidden");
        project.setAttribute("aria-current", "false");
        project.tabIndex = -1;
      }
    });

    // Only projects in the selected category may occupy the three deck positions.
    visibleProjects.forEach((project, index) => {
      const isActive = index === activeIndex;
      const isPrevious = index === previousIndex && total > 2;
      const isNext = index === nextIndex && total > 1;

      project.classList.toggle("is-active", isActive);
      project.classList.toggle("is-prev", isPrevious);
      project.classList.toggle("is-next", isNext);
      project.classList.toggle(
        "is-hidden",
        !isActive && !isPrevious && !isNext
      );

      project.setAttribute("aria-current", isActive ? "true" : "false");
      project.tabIndex = isActive || isPrevious || isNext ? 0 : -1;
    });

    if (projectDeckCount) {
      projectDeckCount.textContent =
        `${String(total).padStart(2, "0")} PROJECTS`;
    }

    if (projectDeckPrevious) {
      projectDeckPrevious.disabled = total <= 1;
    }

    if (projectDeckNext) {
      projectDeckNext.disabled = total <= 1;
    }
  }


  
function selectProject(project, direction = 1) {
  if (!project || project.hidden) return;
  if (project === activeProject) return;

  const outgoingProject = activeProject;

  // Prepare the incoming card.
  project.classList.add("project-transition-incoming");

  // Prepare the outgoing card.
  if (outgoingProject) {
    outgoingProject.classList.add("project-transition-outgoing");
    outgoingProject.style.setProperty(
      "z-index",
      "20",
      "important"
    );
    outgoingProject.style.setProperty(
      "visibility",
      "visible",
      "important"
    );
    outgoingProject.style.setProperty(
      "opacity",
      "1",
      "important"
    );
  }

  activeProject = project;

  projectSelectors.forEach(selector => {
    const isActive = selector === project;

    selector.classList.toggle("active", isActive);
    selector.classList.toggle("is-active", isActive);
    selector.setAttribute("aria-pressed", String(isActive));
  });

  renderSelectedProject(project);
  updateProjectDeck();

  const incomingStart = direction >= 0 ? 110 : -110;
  const outgoingEnd = direction >= 0 ? -110 : 110;

  // Position both cards before starting the transition.
  project.style.setProperty(
    "transition",
    "none",
    "important"
  );

  project.style.setProperty(
    "transform",
    `translate(-50%, -50%) translateX(${incomingStart}%) rotateY(${direction >= 0 ? 12 : -12}deg)`,
    "important"
  );

  if (outgoingProject) {
    outgoingProject.style.setProperty(
      "transition",
      "none",
      "important"
    );

    outgoingProject.style.setProperty(
      "transform",
      "translate(-50%, -50%)",
      "important"
    );
  }

  // Force the browser to register the starting positions.
  void project.offsetWidth;

  requestAnimationFrame(() => {
    project.style.setProperty(
      "transition",
      "transform 650ms cubic-bezier(0.22, 0.8, 0.25, 1), opacity 650ms ease",
      "important"
    );

    project.style.setProperty(
      "transform",
      "translate(-50%, -50%) rotateY(0deg)",
      "important"
    );

    if (outgoingProject) {
      outgoingProject.style.setProperty(
        "transition",
        "transform 650ms cubic-bezier(0.22, 0.8, 0.25, 1), opacity 650ms ease",
        "important"
      );

      outgoingProject.style.setProperty(
        "transform",
        `translate(-50%, -50%) translateX(${outgoingEnd}%) rotateY(${direction >= 0 ? -12 : 12}deg)`,
        "important"
      );

      outgoingProject.style.setProperty(
        "opacity",
        "0",
        "important"
      );
    }
  });

  window.setTimeout(() => {
    [project, outgoingProject].filter(Boolean).forEach(card => {
      card.classList.remove(
        "project-transition-incoming",
        "project-transition-outgoing"
      );

      card.removeAttribute("style");
    });

    updateProjectDeck();
  }, 700);
}



  
function moveProjectDeck(direction) {
  const visibleProjects = getVisibleProjects();

  if (visibleProjects.length <= 1) return;

  let currentIndex = visibleProjects.indexOf(activeProject);

  if (currentIndex < 0) currentIndex = 0;

  const nextIndex =
    (currentIndex + direction + visibleProjects.length) %
    visibleProjects.length;

  selectProject(visibleProjects[nextIndex], direction);
}



  function applyProjectFilter(filter) {
    projectFilters.forEach(button => {
      const isActive = button.dataset.filter === filter;

      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    projectSelectors.forEach(project => {
      const matches =
        filter === "all" || project.dataset.category === filter;

      project.hidden = !matches;
      project.classList.toggle("is-filtered-out", !matches);
    });

    const visibleProjects = getVisibleProjects();

    if (!visibleProjects.includes(activeProject)) {
      selectProject(visibleProjects[0]);
    } else {
      updateProjectDeck();
    }
  }


  /* =====================================================
     3B. DESKTOP BUTTONS AND KEYBOARD NAVIGATION
  ===================================================== */

  projectFilters.forEach(button => {
    button.addEventListener("click", () => {
      applyProjectFilter(button.dataset.filter || "all");
    });
  });

  projectSelectors.forEach(project => {
  project.addEventListener("click", () => {
    const visibleProjects = getVisibleProjects();

    const currentIndex = visibleProjects.indexOf(activeProject);
    const targetIndex = visibleProjects.indexOf(project);

    if (targetIndex < 0 || targetIndex === currentIndex) return;

    const total = visibleProjects.length;
    let direction = targetIndex > currentIndex ? 1 : -1;

    if (Math.abs(targetIndex - currentIndex) > total / 2) {
      direction *= -1;
    }

    selectProject(project, direction);
  });
});

  projectDeckPrevious?.addEventListener("click", () => {
    moveProjectDeck(-1);
  });

  projectDeckNext?.addEventListener("click", () => {
    moveProjectDeck(1);
  });

  projectDeckGrid?.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveProjectDeck(1);
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveProjectDeck(-1);
    }
  });


  /* =====================================================
     3C. MOBILE SWIPE NAVIGATION
  ===================================================== */

  if (projectDeckGrid) {
    let swipeStartX = 0;
    let swipeStartY = 0;
    let swipePointerId = null;
    let swipeStarted = false;
    let horizontalSwipe = false;

    const SWIPE_THRESHOLD = 55;
    const VERTICAL_TOLERANCE = 1.2;

    projectDeckGrid.addEventListener("pointerdown", event => {
      if (event.pointerType !== "touch") return;

      swipeStartX = event.clientX;
      swipeStartY = event.clientY;
      swipePointerId = event.pointerId;

      swipeStarted = true;
      horizontalSwipe = false;
    }, { passive: true });

    projectDeckGrid.addEventListener("pointermove", event => {
      if (!swipeStarted || event.pointerId !== swipePointerId) {
        return;
      }

      const deltaX = event.clientX - swipeStartX;
      const deltaY = event.clientY - swipeStartY;

      if (
        Math.abs(deltaX) > 10 &&
        Math.abs(deltaX) > Math.abs(deltaY) * VERTICAL_TOLERANCE
      ) {
        horizontalSwipe = true;
      }
    }, { passive: true });

    function finishProjectSwipe(event) {
      if (!swipeStarted || event.pointerId !== swipePointerId) {
        return;
      }

      const deltaX = event.clientX - swipeStartX;
      const deltaY = event.clientY - swipeStartY;

      if (
        horizontalSwipe &&
        Math.abs(deltaX) >= SWIPE_THRESHOLD &&
        Math.abs(deltaX) > Math.abs(deltaY) * VERTICAL_TOLERANCE
      ) {
        moveProjectDeck(deltaX < 0 ? 1 : -1);
      }

      swipeStarted = false;
      horizontalSwipe = false;
      swipePointerId = null;
    }

    projectDeckGrid.addEventListener(
      "pointerup",
      finishProjectSwipe,
      { passive: true }
    );

    projectDeckGrid.addEventListener(
      "pointercancel",
      () => {
        swipeStarted = false;
        horizontalSwipe = false;
        swipePointerId = null;
      },
      { passive: true }
    );

    projectDeckGrid.addEventListener(
      "lostpointercapture",
      () => {
        swipeStarted = false;
        horizontalSwipe = false;
        swipePointerId = null;
      }
    );
  }


  if (projectSection && projectSelectors.length) {
    applyProjectFilter("all");
  }


  /* =====================================================
     4. CERTIFICATE DATA AND GALLERY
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
     5. CERTIFICATE CAROUSEL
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
    if (!certificateCards.length || !certificateViewport) {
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
     6. SCROLL REVEAL ANIMATIONS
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
     7. BACK TO TOP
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
     8. AUTOMATIC FOOTER YEAR
  ===================================================== */

  document.querySelectorAll("#year").forEach(element => {
    element.textContent = new Date().getFullYear();
  });


  /* =====================================================
     9. INFINITE MARQUEE
  ===================================================== */

  document.querySelectorAll(".marquee-track").forEach(track => {
    if (track.dataset.duplicated === "true") return;

    track.innerHTML += track.innerHTML;
    track.dataset.duplicated = "true";
  });


  /* =====================================================
     10. SMOOTH INTERNAL NAVIGATION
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
     11. REDUCED MOTION SUPPORT
  ===================================================== */

  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.documentElement.classList.add("reduced-motion");
  }

});


/* =========================================================
   SMOOTH DOUBLE-RING CURSOR + FLOWING NEON GREEN TRAIL
   ========================================================= */

(() => {
  if (
    !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  if (document.querySelector(".cursor-trail-canvas")) return;

  const canvas = document.createElement("canvas");
  canvas.className = "cursor-trail-canvas";
  canvas.setAttribute("aria-hidden", "true");

  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    canvas.remove();
    return;
  }

  const cursorRing = document.createElement("div");
  cursorRing.className = "custom-cursor-ring";
  cursorRing.setAttribute("aria-hidden", "true");

  const cursorDot = document.createElement("div");
  cursorDot.className = "custom-cursor-dot";
  cursorDot.setAttribute("aria-hidden", "true");

  document.body.appendChild(cursorRing);
  document.body.appendChild(cursorDot);

  let width = 0;
  let height = 0;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  let cursorX = mouseX;
  let cursorY = mouseY;

  let animationRunning = false;
  let pointerActive = false;

  const trail = [];
  const MAX_POINTS = 45;
  const TRAIL_DURATION = 650;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function startAnimation() {
    if (animationRunning) return;

    animationRunning = true;
    requestAnimationFrame(animate);
  }

  document.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;

    mouseX = event.clientX;
    mouseY = event.clientY;
    pointerActive = true;

    trail.push({
      x: mouseX,
      y: mouseY,
      time: performance.now()
    });

    if (trail.length > MAX_POINTS) {
      trail.shift();
    }

    startAnimation();
  }, { passive: true });

  document.addEventListener("pointerover", event => {
    const target = event.target;

    if (
      target instanceof Element &&
      target.closest(
        "a, button, .project-selector, input, textarea, select, .skill-tab, .back-top"
      )
    ) {
      cursorRing.classList.add("is-hovering");
    } else {
      cursorRing.classList.remove("is-hovering");
    }
  });

  document.addEventListener("pointerleave", () => {
    pointerActive = false;
    cursorRing.style.opacity = "0";
    cursorDot.style.opacity = "0";
    trail.length = 0;
    startAnimation();
  });

  document.addEventListener("pointerenter", () => {
    cursorRing.style.opacity = "1";
    cursorDot.style.opacity = "1";
  });

  function animate() {
    const now = performance.now();

    ctx.clearRect(0, 0, width, height);

    cursorX += (mouseX - cursorX) * 0.18;
    cursorY += (mouseY - cursorY) * 0.18;

    cursorRing.style.left = `${cursorX}px`;
    cursorRing.style.top = `${cursorY}px`;
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;

    while (
      trail.length &&
      now - trail[0].time > TRAIL_DURATION
    ) {
      trail.shift();
    }

    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i++) {
        const previous = trail[i - 1];
        const current = trail[i];

        const age = now - current.time;
        const opacity = Math.max(
          0,
          1 - age / TRAIL_DURATION
        );

        if (opacity <= 0) continue;

        const progress = i / trail.length;

        ctx.beginPath();
        ctx.moveTo(previous.x, previous.y);
        ctx.lineTo(current.x, current.y);

        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle =
          `rgba(0, 255, 145, ${opacity * 0.75})`;

        ctx.lineWidth = 2 + progress * 2;
        ctx.shadowColor = "#00ff91";
        ctx.shadowBlur = 16 * opacity;

        ctx.stroke();
      }
    }

    ctx.shadowBlur = 0;

    const cursorMoving =
      Math.abs(mouseX - cursorX) > 0.3 ||
      Math.abs(mouseY - cursorY) > 0.3;

    if (cursorMoving || trail.length > 1) {
      requestAnimationFrame(animate);
    } else {
      animationRunning = false;
    }
  }
})();
