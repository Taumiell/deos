(() => {
  const header = document.querySelector("#site-header");
  const hero = document.querySelector(".hero");
  const menuToggle = document.querySelector(".menu-toggle");
  const compactMenu = document.querySelector("#compact-menu");
  const focusTargets = [...document.querySelectorAll(".focus-target")];
  const revealWindows = [...document.querySelectorAll(".reveal-window")];
  const story = document.querySelector(".story");
  const problemGlow = document.querySelector(".problem-glow");
  const problemItems = [...document.querySelectorAll(".problem")];
  const solution = document.querySelector(".solution");
  const deviceSection = document.querySelector(".device-section");
  const deviceStage = document.querySelector(".device-stage");
  const devicePins = [...document.querySelectorAll(".device-pin")];
  const featureCard = document.querySelector(".feature-card");
  const featureCount = document.querySelector(".feature-count");
  const featureCopy = document.querySelector(".feature-copy");
  const calloutPath = document.querySelector(".callout-line path");
  const features = [
    "Сенсорный модуль — собирает и обрабатывает данные, на которых основана работа устройства",
    "Индикаторы показывают уровень заряда сенсора.",
    "Разъём USB-C используется для зарядки устройства.",
    "Тонкий медицинский тейп помогает закрепить сенсор на коже."
  ];
  const pinCenters = [
    { x: 616, y: 390 },
    { x: 799, y: 507 },
    { x: 594, y: 590 },
    { x: 285, y: 681 }
  ];
  const connectorPaths = [
    "M 645 361 L 727 279 H 953.5",
    "M 828 478 L 910 407 H 953.5",
    "M 623 561 L 710 435 H 963.5",
    "M 314 652 L 430 435 H 963.5"
  ];
  let rafPending = false;
  let activeFeature = -1;
  let featureUpdateTimer = 0;

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const smoothstep = (value) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };

  function setFeature(index, animate = true) {
    if (index === activeFeature) return;
    activeFeature = index;
    window.clearTimeout(featureUpdateTimer);
    if (animate) featureCard.classList.add("is-changing");
    featureUpdateTimer = window.setTimeout(() => {
      featureCount.textContent = String(index + 1).padStart(2, "0");
      featureCopy.textContent = features[index];
      featureCard.classList.remove("is-changing");
      devicePins.forEach((pin, pinIndex) => {
        pin.classList.toggle("is-active", pinIndex === index);
        pin.setAttribute("aria-pressed", String(pinIndex === index));
      });
      calloutPath.setAttribute("d", connectorPaths[index]);
    }, animate ? 100 : 0);
  }

  function sectionProgress(section, stageHeight) {
    const rect = section.getBoundingClientRect();
    const travel = Math.max(1, section.offsetHeight - stageHeight);
    return clamp(-rect.top / travel);
  }

  function heatmapPosition(progress, secondOffset, thirdOffset) {
    if (progress < .2) return 0;
    if (progress < .34) return secondOffset * smoothstep((progress - .2) / .14);
    if (progress < .48) return secondOffset;
    if (progress < .62) {
      const mix = smoothstep((progress - .48) / .14);
      return secondOffset + (thirdOffset - secondOffset) * mix;
    }
    return thirdOffset;
  }

  function updateOnScroll() {
    rafPending = false;
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const heroProgress = clamp(scrollY / Math.max(1, hero.offsetHeight));
    header.classList.toggle("is-compact", heroProgress >= .5);

    const storyRect = story.getBoundingClientRect();
    const inStory = scrollY >= hero.offsetHeight && storyRect.bottom > header.offsetHeight && storyRect.top < window.innerHeight;
    header.classList.toggle("is-story", inStory);

    const problemProgress = sectionProgress(story, window.innerHeight);
    const firstLeft = problemItems[0].offsetLeft;
    const secondOffset = problemItems[1].offsetLeft - firstLeft;
    const thirdOffset = problemItems[2].offsetLeft - firstLeft;
    const heatmapX = heatmapPosition(problemProgress, secondOffset, thirdOffset);
    problemGlow.style.setProperty("--problem-x", `${heatmapX}px`);
    problemGlow.style.setProperty("--problem-y", "0px");
    problemGlow.style.setProperty("--problem-rotate", "0deg");
    const problemFade = 1 - smoothstep((problemProgress - .70) / .12);
    problemGlow.style.setProperty("--problem-glow-opacity", `${problemFade}`);
    document.querySelector(".problems").style.setProperty("--problems-opacity", `${problemFade}`);

    const solutionOpacity = smoothstep((problemProgress - .82) / .18);
    solution.style.setProperty("--solution-opacity", solutionOpacity.toFixed(3));

    const deviceRect = deviceSection.getBoundingClientRect();
    header.classList.toggle("is-device", deviceRect.top < window.innerHeight * .1 && deviceRect.bottom > window.innerHeight * .1);
    const deviceProgress = sectionProgress(deviceSection, deviceStage.offsetHeight);
    const nextFeature = Math.min(3, Math.floor(deviceProgress * 4));
    setFeature(nextFeature);
  }

  function requestScrollUpdate() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(updateOnScroll);
  }

  focusTargets.forEach((target, index) => {
    const reveal = revealWindows[index];
    if (!reveal) return;
    const show = () => reveal.classList.add("is-visible");
    const hide = () => reveal.classList.remove("is-visible");
    target.addEventListener("pointerenter", show);
    target.addEventListener("pointerleave", hide);
    target.addEventListener("focus", show);
    target.addEventListener("blur", hide);
    target.addEventListener("click", show);
  });

  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
    menuToggle.setAttribute("aria-label", open ? "Открыть меню" : "Закрыть меню");
    compactMenu.hidden = open;
  });
  compactMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      compactMenu.hidden = true;
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Открыть меню");
    }
  });
  devicePins.forEach((pin) => {
    pin.addEventListener("click", () => setFeature(Number(pin.dataset.feature)));
  });

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  updateOnScroll();
})();
