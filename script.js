
document.addEventListener("DOMContentLoaded", () => {

  /* =====================================================
     1. HERO PROFILE CARD — FLIP + DIGITAL CONTACT QR
  ===================================================== */

  const profileCard = document.querySelector("#profile-flip-card");
  const profileQR = document.querySelector("#profile-contact-qr");

  if (profileCard && profileQR) {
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

    profileQR.src =
      "https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&data=" +
      encodeURIComponent(contactCard);

    const toggleProfileCard = () => {
      const flipped = profileCard.classList.toggle("is-flipped");
      profileCard.setAttribute("aria-pressed", String(flipped));
    };

    profileCard.addEventListener("click", event => {
      if (event.target.closest("a")) return;
      toggleProfileCard();
    });

    profileCard.addEventListener("keydown", event => {
      if (event.target !== profileCard) return;

      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleProfileCard();
      }
    });
  }


  /* =====================================================
     2. MOBILE NAVIGATION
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
     3. INTERACTIVE SKILLS EXPLORER
  ===================================================== */

  const skillTabs = document.querySelectorAll(".skill-tab");
  const skillPanels = document.querySelectorAll(".skill-panel");

  function activateSkill(selectedSkill) {
    skillTabs.forEach(tab => {
      const active = tab.dataset.skill === selectedSkill;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    skillPanels.forEach(panel => {
      const active = panel.dataset.panel === selectedSkill;
      panel.classList.toggle("active", active);
      panel.hidden = !active;
    });
  }

  skillTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      activateSkill(tab.dataset.skill);
    });
  });

  const initialSkill =
    document.querySelector(".skill-tab.active") || skillTabs[0];

  if (initialSkill) {
    activateSkill(initialSkill.dataset.skill);
  }


  /* =====================================================
     4. PROJECT SHOWCASE — FOUR INDEPENDENT DECKS
  ===================================================== */

  const projectSection = document.getElementById("projects");
  const originalGrid = document.getElementById("project-selector-grid");

  const originalProjects = Array.from(
    document.querySelectorAll(".project-selector")
  );

  const projectImages = {
    quantuminsight: "assets/projects/1.png",
    resqroute: "assets/projects/2.png",
    kanoon: "assets/projects/3.png",
    finance: "assets/projects/4.png",
    spam: "assets/projects/5.png",
    movie: "assets/projects/6.png",
    student: "assets/projects/7.png",
    salary: "assets/projects/8.png",
    classroom: "assets/projects/9.png"
  };

  const categories = [
    {
      id: "ai",
      name: "AI & Machine Learning",
      description: "Intelligent applications, predictive models and machine learning solutions."
    },
    {
      id: "quantum",
      name: "Quantum Computing",
      description: "Quantum circuit intelligence, analysis and optimization."
    },
    {
      id: "web",
      name: "Web Applications & LegalTech",
      description: "Practical web platforms and accessible digital solutions."
    },
    {
      id: "emergency",
      name: "Emergency Response & IoT",
      description: "Technology concepts for smarter emergency coordination and automation."
    }
  ];

  const categoryByProject = {
    quantuminsight: "quantum",
    resqroute: "emergency",
    kanoon: "web",
    finance: "web",
    spam: "ai",
    movie: "ai",
    student: "ai",
    salary: "ai",
    classroom: "emergency"
  };

  const splitValues = value =>
    String(value || "")
      .split("|")
      .map(item => item.trim())
      .filter(Boolean);

  const makeElement = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };

  const validExternalURL = value =>
    /^https?:\/\//i.test(String(value || "").trim());

  let projectCards = [];
  let deckStates = {};
  let activeFilter = "all";

  if (projectSection && originalGrid && originalProjects.length) {

    /* Add project images and correct project categories. */

    originalProjects.forEach((project, index) => {
      const id = project.dataset.project;

      project.dataset.category = categoryByProject[id] || project.dataset.category || "ai";

      const imagePath = projectImages[id];

      if (imagePath && !project.querySelector(".project-selector-image")) {
        const image = document.createElement("img");
        image.className = "project-selector-image";
        image.src = imagePath;
        image.alt = `${project.dataset.title || "Project"} preview`;
        image.loading = index < 3 ? "eager" : "lazy";
        image.decoding = "async";
        image.draggable = false;
        project.prepend(image);
      }
    });

    /* Ensure all four category filters are available. */

    const filterContainer = projectSection.querySelector(".project-filters");

    const filterLabels = {
      all: "All Projects",
      ai: "AI & Machine Learning",
      quantum: "Quantum Computing",
      web: "Web Applications & LegalTech",
      emergency: "Emergency Response & IoT"
    };

    if (filterContainer) {
      const existingFilters = Array.from(
        filterContainer.querySelectorAll(".project-filter")
      );

      existingFilters.forEach(button => {
        const filter = button.dataset.filter;

        if (filterLabels[filter]) {
          button.textContent = filterLabels[filter];
        }
      });

      if (!filterContainer.querySelector('[data-filter="quantum"]')) {
        const quantumFilter = makeElement(
          "button",
          "project-filter",
          filterLabels.quantum
        );

        quantumFilter.type = "button";
        quantumFilter.dataset.filter = "quantum";
        quantumFilter.setAttribute("aria-pressed", "false");
        filterContainer.appendChild(quantumFilter);
      }

      ["all", "ai", "quantum", "web", "emergency"].forEach(filter => {
        if (!filterContainer.querySelector(`[data-filter="${filter}"]`)) {
          const button = makeElement(
            "button",
            "project-filter",
            filterLabels[filter]
          );
          button.type = "button";
          button.className = "project-filter";
          button.dataset.filter = filter;
          button.setAttribute("aria-pressed", "false");
          filterContainer.appendChild(button);
        }
      });
    }

    /* Create the new category-deck layout. */

    const deckContainer = makeElement("div", "project-category-decks");
    deckContainer.id = "project-category-decks";

    const details = document.getElementById("project-deck-details") ||
      makeElement("section", "project-deck-details");

    details.id = "project-deck-details";
    details.setAttribute("aria-live", "polite");

    originalGrid.replaceWith(deckContainer);

    const legacyHeading = projectSection.querySelector(".project-selector-heading");
    if (legacyHeading) legacyHeading.remove();

    /* Convert each existing project record into a flip card. */

    projectCards = originalProjects.map((original, index) => {
      const id = original.dataset.project;
      const category = categoryByProject[id] || original.dataset.category;

      const card = makeElement("article", "project-selector project-flip-card");
      Array.from(original.attributes).forEach(attribute => {
        card.setAttribute(attribute.name, attribute.value);
      });

      card.classList.remove("active", "is-active", "is-prev", "is-next", "is-hidden");
      card.classList.add("project-flip-card");
      card.dataset.category = category;
      card.dataset.projectIndex = String(index);
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-pressed", "false");
      card.setAttribute(
        "aria-label",
        `${original.dataset.title || "Project"}. Activate to view project details.`
      );

      const front = makeElement("div", "project-card-front");
      const back = makeElement("div", "project-card-back");

      while (original.firstChild) {
        front.appendChild(original.firstChild);
      }

      const title = original.dataset.title || "Project";
      const type = original.dataset.type || "PROJECT";
      const description =
        original.dataset.description || "Project description coming soon.";

      const categoryInfo =
        categories.find(item => item.id === category);

      const backLabel = makeElement(
        "p",
        "project-card-back-category",
        categoryInfo ? categoryInfo.name : "Featured Project"
      );

      const backTitle = makeElement("h3", "project-card-back-title", title);
      const backType = makeElement("p", "project-card-back-type", type);
      const backDescription = makeElement(
        "p",
        "project-card-back-description",
        description
      );

      back.append(backLabel, backTitle, backType, backDescription);

      const features = splitValues(original.dataset.features);

      if (features.length) {
        back.appendChild(makeElement("h4", "project-card-back-heading", "Key Features"));

        const featureList = makeElement("ul", "project-card-feature-list");

        features.forEach(feature => {
          featureList.appendChild(makeElement("li", "", feature));
        });

        back.appendChild(featureList);
      }

      const technologies = splitValues(original.dataset.tech);

      if (technologies.length) {
        back.appendChild(makeElement("h4", "project-card-back-heading", "Technologies"));

        const techList = makeElement("div", "project-card-tech-list");

        technologies.forEach(technology => {
          techList.appendChild(
            makeElement("span", "project-tech-tag", technology)
          );
        });

        back.appendChild(techList);
      }

      if (original.dataset.status) {
        back.appendChild(
          makeElement(
            "p",
            "project-card-status",
            `Status: ${original.dataset.status}`
          )
        );
      }

      if (original.dataset.note) {
        back.appendChild(
          makeElement(
            "p",
            "project-card-note",
            original.dataset.note
          )
        );
      }

      const links = makeElement("div", "project-card-links");

      if (validExternalURL(original.dataset.link)) {
        const demoLink = makeElement(
          "a",
          "project-card-link project-card-demo",
          `${original.dataset.linkLabel || "Live Demo"} ↗`
        );

        demoLink.href = original.dataset.link;
        demoLink.target = "_blank";
        demoLink.rel = "noopener noreferrer";
        demoLink.addEventListener("click", event => event.stopPropagation());
        links.appendChild(demoLink);
      }

      if (validExternalURL(original.dataset.github)) {
        const githubLink = makeElement(
          "a",
          "project-card-link project-card-github",
          "GitHub ↗"
        );

        githubLink.href = original.dataset.github;
        githubLink.target = "_blank";
        githubLink.rel = "noopener noreferrer";
        githubLink.addEventListener("click", event => event.stopPropagation());
        links.appendChild(githubLink);
      }

      if (links.children.length) {
        back.appendChild(links);
      }

      back.appendChild(
        makeElement("span", "project-card-back-hint", "↻ CLICK TO RETURN")
      );

      front.appendChild(
        makeElement("span", "project-card-front-hint", "↻ CLICK TO EXPLORE")
      );

      card.append(front, back);

      card.addEventListener("click", event => {
        if (event.target.closest("a")) return;
        card.classList.toggle("is-flipped");
        card.setAttribute(
          "aria-pressed",
          String(card.classList.contains("is-flipped"))
        );
      });

      card.addEventListener("keydown", event => {
        if (event.target !== card) return;

        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          card.click();
        }
      });

      return card;
    });

    /* Shared project details panel, retained for compatibility. */

    const detailsParent = deckContainer.parentElement;
    detailsParent.appendChild(details);

    function renderProjectDetails(card) {
      if (!card) return;

      const data = card.dataset;
      details.innerHTML = "";

      const content = makeElement("div", "project-deck-details-content");

      const category = categories.find(item => item.id === data.category);

      content.append(
        makeElement(
          "p",
          "project-details-category",
          `${category ? category.name : "Featured Project"}`
        ),
        makeElement("h3", "project-details-title", data.title || "Project"),
        makeElement(
          "p",
          "project-details-description",
          data.description || "Project description coming soon."
        )
      );

      const features = splitValues(data.features);

      if (features.length) {
        content.appendChild(makeElement("h4", "", "Key Features"));

        const list = makeElement("ul", "project-details-features");

        features.forEach(feature => {
          list.appendChild(makeElement("li", "", feature));
        });

        content.appendChild(list);
      }

      const technologies = splitValues(data.tech);

      if (technologies.length) {
        content.appendChild(makeElement("h4", "", "Technologies"));

        const tags = makeElement("div", "project-details-tags");

        technologies.forEach(technology => {
          tags.appendChild(makeElement("span", "project-tech-tag", technology));
        });

        content.appendChild(tags);
      }

      if (data.status) {
        content.appendChild(
          makeElement("p", "project-details-status", `Status: ${data.status}`)
        );
      }

      if (data.note) {
        content.appendChild(
          makeElement("p", "project-details-note", data.note)
        );
      }

      if (validExternalURL(data.link)) {
        const link = makeElement(
          "a",
          "project-details-demo",
          `${data.linkLabel || "Live Demo"} ↗`
        );

        link.href = data.link;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        content.appendChild(link);
      }

      details.appendChild(content);
    }

    /* Create one independent deck for every category. */

    categories.forEach(category => {
      const projects = projectCards.filter(
        card => card.dataset.category === category.id
      );

      const section = makeElement("section", "project-category-deck");
      section.dataset.categoryDeck = category.id;

      const heading = makeElement("div", "project-category-heading");
      heading.append(
        makeElement("p", "project-category-eyebrow", "PROJECT CATEGORY"),
        makeElement("h3", "project-category-title", category.name),
        makeElement("p", "project-category-description", category.description)
      );

      const toolbar = makeElement("div", "project-category-toolbar");

      const counter = makeElement(
        "span",
        "project-category-count",
        `01 / ${String(projects.length).padStart(2, "0")}`
      );

      const controls = makeElement("div", "project-category-controls");

      const previous = makeElement("button", "project-deck-control", "←");
      previous.type = "button";
      previous.setAttribute("aria-label", `Previous ${category.name} project`);

      const next = makeElement("button", "project-deck-control", "→");
      next.type = "button";
      next.setAttribute("aria-label", `Next ${category.name} project`);

      controls.append(previous, next);
      toolbar.append(counter, controls);

      const stage = makeElement("div", "project-category-stage");
      stage.setAttribute("tabindex", "0");
      stage.setAttribute(
        "aria-label",
        `${category.name} project deck. Use arrow keys to browse.`
      );

      projects.forEach(card => stage.appendChild(card));

      const instructions = makeElement(
        "p",
        "project-deck-instructions",
        "← SELECT A CARD OR USE THE ARROWS TO EXPLORE →"
      );

      section.append(heading, toolbar, stage, instructions);
      deckContainer.appendChild(section);

      deckStates[category.id] = {
        section,
        projects,
        stage,
        counter,
        previous,
        next,
        index: 0
      };

      const move = direction => {
        const state = deckStates[category.id];

        if (!state || state.projects.length <= 1) return;

        state.index =
          (state.index + direction + state.projects.length) %
          state.projects.length;

        updateDeck(category.id);
      };

      previous.addEventListener("click", () => move(-1));
      next.addEventListener("click", () => move(1));

      stage.addEventListener("keydown", event => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          move(1);
        }

        if (event.key === "ArrowLeft") {
          event.preventDefault();
          move(-1);
        }
      });

      /* Touch swipe for this category only. */

      let startX = 0;
      let startY = 0;

      stage.addEventListener("touchstart", event => {
        const touch = event.changedTouches[0];
        startX = touch.clientX;
        startY = touch.clientY;
      }, { passive: true });

      stage.addEventListener("touchend", event => {
        const touch = event.changedTouches[0];
        const deltaX = touch.clientX - startX;
        const deltaY = touch.clientY - startY;

        if (
          Math.abs(deltaX) > 55 &&
          Math.abs(deltaX) > Math.abs(deltaY) * 1.2
        ) {
          move(deltaX < 0 ? 1 : -1);
        }
      }, { passive: true });
    });

    /* Update one category's card positions and controls. */

    function updateDeck(categoryId) {
      const state = deckStates[categoryId];
      if (!state || !state.projects.length) return;

      const total = state.projects.length;
      const activeIndex = state.index;

      state.projects.forEach((card, index) => {
        const previousIndex = (activeIndex - 1 + total) % total;
        const nextIndex = (activeIndex + 1) % total;

        const active = index === activeIndex;
        const previous = total > 2 && index === previousIndex;
        const next = total > 1 && index === nextIndex;

        card.classList.toggle("is-active", active);
        card.classList.toggle("is-prev", previous);
        card.classList.toggle("is-next", next);
        card.classList.toggle(
          "is-hidden",
          !active && !previous && !next
        );

        card.setAttribute("aria-current", String(active));
        card.tabIndex = active || previous || next ? 0 : -1;
      });

      state.counter.textContent =
        `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

      state.previous.disabled = total <= 1;
      state.next.disabled = total <= 1;
    }

    /* Clicking a card updates its category's selected project. */

    projectCards.forEach(card => {
      card.addEventListener("click", () => {
        const categoryId = card.dataset.category;
        const state = deckStates[categoryId];

        if (!state) return;

        const index = state.projects.indexOf(card);

        if (index >= 0) {
          state.index = index;
          updateDeck(categoryId);
          renderProjectDetails(card);
        }
      });
    });

    /* Category filtering. */

    const filters = Array.from(
      projectSection.querySelectorAll(".project-filter")
    );

    function applyProjectFilter(filter) {
      activeFilter = filter;

      filters.forEach(button => {
        const active = button.dataset.filter === filter;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });

      categories.forEach(category => {
        const state = deckStates[category.id];
        if (!state) return;

        state.section.hidden =
          filter !== "all" && filter !== category.id;
      });

      const selectedCategory =
        filter === "all" ? categories[0].id : filter;

      const state = deckStates[selectedCategory];

      if (state && state.projects.length) {
        updateDeck(selectedCategory);
        renderProjectDetails(state.projects[state.index]);
      }
    }

    filters.forEach(button => {
      button.addEventListener("click", () => {
        applyProjectFilter(button.dataset.filter || "all");
      });
    });

    /* Initialize all four decks. */

    categories.forEach(category => {
      updateDeck(category.id);

      const state = deckStates[category.id];

      if (state && state.projects.length) {
        state.projects.forEach(card => {
          card.setAttribute("aria-pressed", "false");
        });
      }
    });

    applyProjectFilter("all");

    const totalProjects = projectCards.length;
    const originalCount = document.getElementById("project-selector-count");

    if (originalCount) {
      originalCount.textContent =
        `${String(totalProjects).padStart(2, "0")} PROJECTS`;
    }
  }


  /* =====================================================
     5. CERTIFICATE DATA AND GALLERY
  ===================================================== */

  const certificateGrid = document.getElementById("certificate-grid");
  const certificateCount = document.querySelector(".certificate-count");
  const certificateViewport = document.getElementById("certificate-viewport");
  const previousButton = document.getElementById("certificate-prev");
  const nextButton = document.getElementById("certificate-next");
  const progressBar = document.getElementById("certificate-progress-bar");
  const progressContainer = document.querySelector(".certificate-progress");
  const positionLabel = document.getElementById("certificate-position");

  let certificateCards = [];
  let currentCertificate = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartScroll = 0;
  let dragDistance = 0;
  let suppressNextClick = false;
  let scrollTimeout = null;
  let carouselInitialized = false;

  const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);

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
        throw new Error(`Certificate request failed: ${response.status}`);
      }

      const certificates = await response.json();

      if (!Array.isArray(certificates) || !certificates.length) {
        throw new Error("No certificates found.");
      }

      certificateGrid.innerHTML = "";

      certificates.forEach(certificate => {
        const title = escapeHTML(certificate.title);
        const issuer = escapeHTML(certificate.issuer);
        const filePath = safeAssetPath(certificate.file);
        const previewPath = safeAssetPath(certificate.preview);

        if (!title || !filePath || !previewPath) {
          console.warn("Skipping invalid certificate entry:", certificate);
          return;
        }

        const card = document.createElement("article");
        card.className = "certificate-card";

        card.innerHTML = `
          <a class="certificate-preview-link"
             href="${filePath}"
             target="_blank"
             rel="noopener noreferrer"
             aria-label="Open certificate: ${title}">
            <img src="${previewPath}"
                 alt="Certificate preview: ${title}"
                 loading="lazy"
                 draggable="false">
          </a>
          <div class="certificate-card-body">
            <p class="certificate-issuer">${issuer}</p>
            <h4>${title}</h4>
            <a class="certificate-view-link"
               href="${filePath}"
               target="_blank"
               rel="noopener noreferrer">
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

      if (positionLabel) {
        positionLabel.textContent =
          `01 / ${String(certificateCards.length).padStart(2, "0")}`;
      }

      progressContainer?.setAttribute(
        "aria-valuemax",
        String(certificateCards.length)
      );

      initializeCertificateCarousel();

    } catch (error) {
      console.error("Certificate gallery error:", error);

      certificateGrid.innerHTML = `
        <p class="certificate-loading">
          Unable to load certificates. Please check
          assets/assets/certificates.json and the certificate files.
        </p>
      `;

      if (positionLabel) positionLabel.textContent = "00 / 00";
      if (previousButton) previousButton.disabled = true;
      if (nextButton) nextButton.disabled = true;
    }
  }


  /* =====================================================
     6. CERTIFICATE CAROUSEL
  ===================================================== */

  function initializeCertificateCarousel() {
    if (
      !certificateViewport ||
      !certificateCards.length ||
      carouselInitialized
    ) return;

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

    certificateViewport.addEventListener("scroll", () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(updateCurrentFromScroll, 80);
    }, { passive: true });

    certificateViewport.addEventListener("pointerdown", event => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;

      isDragging = true;
      dragDistance = 0;
      dragStartX = event.clientX;
      dragStartScroll = certificateViewport.scrollLeft;
      certificateViewport.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", event => {
      if (!isDragging) return;

      const distance = event.clientX - dragStartX;

      dragDistance = Math.max(dragDistance, Math.abs(distance));
      certificateViewport.scrollLeft = dragStartScroll - distance;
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

    certificateViewport.addEventListener("click", event => {
      if (suppressNextClick) {
        event.preventDefault();
        event.stopPropagation();
        suppressNextClick = false;
      }
    }, true);

    window.addEventListener("resize", () => {
      showCertificate(currentCertificate, "auto");
    });
  }

  function showCertificate(index, behavior) {
    if (!certificateCards.length || !certificateViewport) return;

    currentCertificate = Math.max(
      0,
      Math.min(index, certificateCards.length - 1)
    );

    const card = certificateCards[currentCertificate];
    const cardRect = card.getBoundingClientRect();
    const viewportRect = certificateViewport.getBoundingClientRect();

    const cardLeft =
      cardRect.left - viewportRect.left + certificateViewport.scrollLeft;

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
    if (!certificateCards.length || !certificateViewport) return;

    const viewportCenter =
      certificateViewport.getBoundingClientRect().left +
      certificateViewport.clientWidth / 2;

    let closestIndex = 0;
    let closestDistance = Infinity;

    certificateCards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const distance = Math.abs(
        viewportCenter - (rect.left + rect.width / 2)
      );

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

    progressContainer?.setAttribute(
      "aria-valuenow",
      String(currentCertificate + 1)
    );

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
     7. SCROLL REVEAL ANIMATIONS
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

    revealElements.forEach(element => revealObserver.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add("visible"));
  }


  /* =====================================================
     8. BACK TO TOP
  ===================================================== */

  const backTop = document.querySelector(".back-top");

  const updateBackTop = () => {
    backTop?.classList.toggle("visible", window.scrollY > 450);
  };

  window.addEventListener("scroll", updateBackTop, { passive: true });
  updateBackTop();

  backTop?.addEventListener("click", event => {
    event.preventDefault();

    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth"
    });
  });


  /* =====================================================
     9. AUTOMATIC FOOTER YEAR
  ===================================================== */

  document.querySelectorAll("#year").forEach(element => {
    element.textContent = new Date().getFullYear();
  });


  /* =====================================================
     10. INFINITE MARQUEE
  ===================================================== */

  document.querySelectorAll(".marquee-track").forEach(track => {
    if (track.dataset.duplicated === "true") return;

    track.innerHTML += track.innerHTML;
    track.dataset.duplicated = "true";
  });


  /* =====================================================
     11. SMOOTH INTERNAL NAVIGATION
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
     12. REDUCED MOTION SUPPORT
  ===================================================== */

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("reduced-motion");
  }

});


/* =========================================================
   ROTATING SQUARE CURSOR + FLOWING NEON GREEN TRAIL
========================================================= */

(() => {
  if (
    !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) return;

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

  const cursor = document.createElement("div");
  cursor.className = "custom-rotating-cursor";
  cursor.setAttribute("aria-hidden", "true");
  document.body.appendChild(cursor);

  let width = 0;
  let height = 0;
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let cursorX = mouseX;
  let cursorY = mouseY;
  let animationRunning = false;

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

    trail.push({
      x: mouseX,
      y: mouseY,
      time: performance.now()
    });

    if (trail.length > MAX_POINTS) trail.shift();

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
      cursor.classList.add("is-hovering");
    } else {
      cursor.classList.remove("is-hovering");
    }
  });

  document.addEventListener("pointerleave", () => {
    cursor.style.opacity = "0";
    trail.length = 0;
    startAnimation();
  });

  document.addEventListener("pointerenter", () => {
    cursor.style.opacity = "1";
  });

  function animate() {
    const now = performance.now();

    ctx.clearRect(0, 0, width, height);

    cursorX += (mouseX - cursorX) * 0.22;
    cursorY += (mouseY - cursorY) * 0.22;

    cursor.style.left = `${cursorX}px`;
    cursor.style.top = `${cursorY}px`;

    while (trail.length && now - trail[0].time > TRAIL_DURATION) {
      trail.shift();
    }

    if (trail.length > 1) {
      for (let index = 1; index < trail.length; index++) {
        const previous = trail[index - 1];
        const current = trail[index];

        const age = now - current.time;
        const opacity = Math.max(0, 1 - age / TRAIL_DURATION);

        if (opacity <= 0) continue;

        const progress = index / trail.length;

        ctx.beginPath();
        ctx.moveTo(previous.x, previous.y);
        ctx.lineTo(current.x, current.y);

        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = `rgba(0, 255, 145, ${opacity * 0.75})`;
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
