(() => {
  const header = document.querySelector("#site-header");
  const hero = document.querySelector(".hero");
  const menuToggle = document.querySelector(".menu-toggle");
  const compactMenu = document.querySelector("#compact-menu");
  const focusTargets = [...document.querySelectorAll(".focus-target")];
  const revealWindows = [...document.querySelectorAll(".reveal-window")];
  const story = document.querySelector(".story");
  const storyStage = story.querySelector(".story-stage");
  const problemGlow = story.querySelector(".problem-glow");
  const problems = story.querySelector(".problems");
  const problemItems = [...document.querySelectorAll(".problem")];
  const solution = document.querySelector(".solution");
  const solutionText = solution.querySelectorAll(".solution-label, .solution-copy");
  solution.querySelector(".solution-glow")?.style.setProperty("animation", "none");
  const deviceSection = document.querySelector(".device-section");
  const deviceStage = document.querySelector(".device-stage");
  const devicePins = [...deviceStage.querySelectorAll(".device-pin")];
  const deviceSteps = [...deviceStage.querySelectorAll(".device-steps button")];
  const deviceCanvas = deviceStage.querySelector(".device-canvas");
  const deviceImage = deviceStage.querySelector(".device-render");
  const callout = deviceStage.querySelector(".callout-line");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileLayout = window.matchMedia("(max-width: 640px)");
  const storyLava = window.createDeosLavaStory?.(storyStage, problemItems, reducedMotion);
  const featureCard = document.querySelector(".feature-card");
  const featureCount = document.querySelector(".feature-count");
  const featureCopy = document.querySelector(".feature-copy");
  const calloutPath = document.querySelector(".callout-line path");
  const appSection = document.querySelector(".app-section");
  const appStage = document.querySelector(".app-stage");
  const appRunway = appSection.querySelector(".app-runway");
  const appPreview = appSection.querySelector(".app-preview");
  const appDownloads = appSection.querySelector(".app-downloads");
  const appMobileOutro = appSection.querySelector(".app-mobile-outro");
  const appScreens = [...document.querySelectorAll(".app-screen")];
  const appBubbles = [...document.querySelectorAll(".app-bubble")];
  const mobileAppButtons = [...document.querySelectorAll(".mobile-app-tabs button")];
  const mobileAttentionPhotos = [...document.querySelectorAll(".mobile-attention-grid img")];
  const attentionSection = document.querySelector(".attention-section");
  const attentionStage = document.querySelector(".attention-stage");
  const attentionPhotos = [...document.querySelectorAll(".attention-photo")];
  const faqItems = [...document.querySelectorAll(".faq-item")];
  const features = [
    "Сенсорный модуль — собирает и обрабатывает данные, на которых основана работа устройства",
    "Индикаторы показывают уровень заряда сенсора.",
    "Разъём USB-C используется для зарядки устройства.",
    "Тонкий медицинский тейп помогает закрепить сенсор на коже."
  ];
  // Hold on each assembly detail; ease through the intervening rotations.
  const poseBoundaries = [.23, .48, .73];
  const poseStops = [0, .35, .60, .85];
  const transitionHalfWidth = .075;
  // Locations in the original fallback render, as fractions of its natural dimensions.
  const staticTargets = [[.48, .416], [.604, .633], [.394, .685], [.772, .563]];
  let rafPending = false;
  let activeFeature = -1;
  let activeAppStep = 0;
  let deviceRenderer = null;
  let requestedPose = 0;
  let displayedPose = 0;
  let previousPoseTime = 0;
  let poseFrame = 0;
  let modelLayoutDirty = true;
  let modelLayout = null;
  let modelVisible = false;

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const smoothstep = (value) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };

  function setFeature(index) {
    if (index === activeFeature) return;
    activeFeature = index;
    featureCount.textContent = String(index + 1).padStart(2, "0");
    featureCopy.textContent = features[index];
    [devicePins, deviceSteps].forEach((group) => group.forEach((button, buttonIndex) => {
      button.classList.toggle("is-active", buttonIndex === index);
      button.setAttribute("aria-pressed", String(buttonIndex === index));
    }));
  }

  function poseAtProgress(progress) {
    return poseBoundaries.reduce((pose, boundary) => pose + (reducedMotion.matches
      ? Number(progress >= boundary)
      : smoothstep((progress - boundary + transitionHalfWidth) / (2 * transitionHalfWidth))), 0);
  }

  function queuePose() {
    if (!poseFrame) poseFrame = window.requestAnimationFrame(drawDevice);
  }

  function measureDevice() {
    const stage = deviceStage.getBoundingClientRect();
    const canvas = deviceCanvas.getBoundingClientRect();
    const card = featureCard.getBoundingClientRect();
    if (!canvas.width || !canvas.height) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    callout.setAttribute("viewBox", `0 0 ${stage.width} ${stage.height}`);
    deviceRenderer?.resize(canvas.width, canvas.height, dpr);
    return {
      x: canvas.left - stage.left, y: canvas.top - stage.top,
      width: canvas.width, height: canvas.height,
      cardLeft: card.left - stage.left, cardTop: card.top - stage.top, cardHeight: card.height, cardWidth: card.width
    };
  }

  function fallbackTargets({ width, height }) {
    const w = deviceImage.naturalWidth || 1492;
    const h = deviceImage.naturalHeight || 1054;
    const scale = Math.min(width / w, height / h);
    const x0 = (width - w * scale) / 2;
    const y0 = (height - h * scale) / 2;
    return staticTargets.map(([u, v]) => ({ x: x0 + u * w * scale, y: y0 + v * h * scale, visible: true }));
  }

  function disableDeviceRenderer() {
    deviceStage.classList.remove("has-3d");
    deviceRenderer = null;
  }

  function enableDeviceRenderer() {
    try {
      deviceRenderer = window.createDeosSensor?.(deviceCanvas) || null;
    } catch (error) {
      deviceRenderer = null;
      console.warn("Interactive sensor unavailable; showing the device image.", error);
    }
    deviceStage.classList.toggle("has-3d", Boolean(deviceRenderer));
    modelLayoutDirty = true;
    queuePose();
  }

  function drawDevice(time) {
    poseFrame = 0;
    const elapsed = previousPoseTime ? Math.min(42, time - previousPoseTime) : 16;
    const diff = requestedPose - displayedPose;
    if (reducedMotion.matches || !modelVisible || Math.abs(diff) < .003) {
      displayedPose = requestedPose;
    } else {
      displayedPose += diff * (1 - Math.exp(-elapsed / 60));
    }
    previousPoseTime = time;
    const index = Math.round(displayedPose);
    setFeature(index);

    if (modelLayoutDirty) {
      modelLayoutDirty = false;
      try {
        modelLayout = measureDevice();
      } catch {
        disableDeviceRenderer();
        modelLayout = measureDevice();
      }
    }
    if (modelLayout) {
      let projected;
      try {
        projected = deviceRenderer?.render(displayedPose);
      } catch {
        disableDeviceRenderer();
      }
      const layout = modelLayout;
      const points = (projected || fallbackTargets(layout)).map((point) => point && ({
        x: layout.x + point.x,
        y: layout.y + point.y,
        visible: point.visible && Number.isFinite(point.x) && Number.isFinite(point.y)
      }));
      const active = points[index];
      devicePins.forEach((pin, i) => {
        const point = points[i];
        const pointVisible = Boolean(point?.visible);
        const overlapsActive = i !== index && active?.visible && pointVisible &&
          Math.hypot(active.x - point.x, active.y - point.y) < 37;
        if ((!pointVisible || overlapsActive) && document.activeElement === pin) {
          deviceSteps[i].focus({ preventScroll: true });
        }
        pin.hidden = !pointVisible || overlapsActive;
        if (!pin.hidden) {
          pin.style.left = `${point.x}px`;
          pin.style.top = `${point.y}px`;
        }
      });
      if (active?.visible && mobileLayout.matches) {
        const endX = clamp(active.x, layout.cardLeft + 16, layout.cardLeft + layout.cardWidth - 16);
        const endY = layout.cardTop;
        const bendY = endY - 16;
        const startY = Math.min(active.y + 13, bendY - 1);
        calloutPath.setAttribute("d", `M ${active.x} ${startY} L ${endX} ${bendY} V ${endY}`);
      } else if (active?.visible) {
        const endX = layout.cardLeft;
        const endY = layout.cardTop + layout.cardHeight * .42;
        const elbowX = endX - Math.min(55, Math.max(12, (endX - active.x) * .28));
        const startX = active.x;
        const startY = active.y;
        const pinOffset = 12 / (Math.hypot(elbowX - startX, endY - startY) || 1);
        const x = startX + (elbowX - startX) * pinOffset;
        const y = startY + (endY - startY) * pinOffset;
        calloutPath.setAttribute("d", `M ${x} ${y} L ${elbowX} ${endY} H ${endX}`);
      } else {
        calloutPath.removeAttribute("d");
      }
    }
    if (displayedPose !== requestedPose) queuePose();
    else previousPoseTime = 0;
  }

  function setAppStep(index) {
    if (index === activeAppStep) return;
    activeAppStep = index;
    mobileAppButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    appScreens.forEach((screen, screenIndex) => {
      screen.classList.toggle("is-active", screenIndex === index);
      screen.setAttribute("aria-hidden", String(screenIndex !== index));
    });
    appBubbles.forEach((bubble, bubbleIndex) => {
      bubble.classList.toggle("is-active", bubbleIndex === index);
      bubble.setAttribute("aria-hidden", String(bubbleIndex !== index));
    });
  }

  function appTimeline() {
    const top = appRunway.getBoundingClientRect().top;
    const inset = mobileLayout.matches ? Number.parseFloat(getComputedStyle(appStage).top) || 0 : 0;
    const travel = Math.max(1, appRunway.offsetHeight - appStage.offsetHeight);
    return { progress: clamp((inset - top) / travel), start: window.scrollY + top - inset, travel };
  }

  function syncAppDownloads() {
    const destination = mobileLayout.matches ? appMobileOutro : appPreview;
    if (appDownloads.parentElement !== destination) destination.append(appDownloads);
  }
  syncAppDownloads();
  mobileLayout.addEventListener("change", () => {
    syncAppDownloads();
    requestScrollUpdate();
  });

  function sectionProgress(section, stageHeight) {
    const rect = section.getBoundingClientRect();
    const travel = Math.max(1, section.offsetHeight - stageHeight);
    return clamp(-rect.top / travel);
  }

  function heatmapPosition(progress, positions) {
    if (progress < .13) return positions[0];
    if (progress < .27) return positions[0] + (positions[1] - positions[0]) * smoothstep((progress - .13) / .14);
    if (progress < .32) return positions[1];
    if (progress < .46) {
      const mix = smoothstep((progress - .32) / .14);
      return positions[1] + (positions[2] - positions[1]) * mix;
    }
    return positions[2];
  }

  function updateOnScroll() {
    rafPending = false;
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const heroProgress = clamp(scrollY / Math.max(1, hero.offsetHeight));
    header.classList.toggle("is-compact", scrollY >= hero.offsetHeight);

    const storyRect = story.getBoundingClientRect();
    hero.classList.toggle("is-past", storyRect.bottom <= 0);
    const inStory = scrollY >= hero.offsetHeight && storyRect.bottom > header.offsetHeight && storyRect.top < window.innerHeight;
    header.classList.toggle("is-story", inStory);

    const problemProgress = sectionProgress(story, mobileLayout.matches ? storyStage.offsetHeight : window.innerHeight);
    problemItems.forEach((item, index) => {
      const visible = problemProgress >= [0, .13, .32][index] && problemProgress < .62;
      item.classList.toggle("is-visible", visible);
      if (visible && storyRect.top < window.innerHeight * .45 && storyRect.bottom > 0) {
        item.classList.add("did-turn");
      }
    });
    if (!storyLava) {
      const glowCenterX = problemGlow.offsetLeft + problemGlow.offsetWidth / 2;
      const glowCenterY = problemGlow.offsetTop + problemGlow.offsetHeight / 2;
      const xStops = problemItems.map(item => item.offsetLeft + item.offsetWidth / 2 - glowCenterX);
      const yStops = problemItems.map(item => item.offsetTop + item.offsetHeight / 2 - glowCenterY);
      problemGlow.style.setProperty("--problem-x", `${heatmapPosition(problemProgress, xStops)}px`);
      problemGlow.style.setProperty("--problem-y", `${heatmapPosition(problemProgress, yStops)}px`);
    }
    // Crossfade scenery continuously. The incoming solution stays opaque at
    // the end of the sticky stage so the next section physically pushes it out.
    const solutionOpacity = smoothstep((problemProgress - .53) / .22);
    const warmOpacity = 1 - smoothstep((problemProgress - .56) / .19);
    const problemTextOpacity = 1 - smoothstep((problemProgress - .51) / .105);
    const solutionTextOpacity = smoothstep((problemProgress - .595) / .155);
    storyStage.style.setProperty("--problem-glow-opacity", warmOpacity.toFixed(3));
    problems.style.setProperty("--problems-opacity", problemTextOpacity.toFixed(3));
    solution.style.setProperty("--solution-opacity", solutionOpacity.toFixed(3));
    solutionText.forEach((element) => {
      element.style.opacity = solutionOpacity ? Math.min(1, solutionTextOpacity / solutionOpacity).toFixed(3) : "0";
    });
    storyLava?.setState(problemProgress, storyRect.bottom > 0 && storyRect.top < window.innerHeight, warmOpacity);

    const deviceRect = deviceSection.getBoundingClientRect();
    header.classList.toggle("is-device", deviceRect.top < window.innerHeight * .1 && deviceRect.bottom > window.innerHeight * .1);
    const deviceProgress = sectionProgress(deviceSection, deviceStage.offsetHeight);
    modelVisible = deviceRect.top < window.innerHeight && deviceRect.bottom > 0;
    const nextPose = poseAtProgress(deviceProgress);
    if (nextPose !== requestedPose) {
      requestedPose = nextPose;
      queuePose();
    }

    const { progress: appProgress } = appTimeline();
    setAppStep(Math.min(appScreens.length - 1, Math.floor(appProgress * appScreens.length)));
    if (mobileLayout.matches) {
      const start = window.innerHeight * .81;
      const range = window.innerHeight * .37;
      mobileAttentionPhotos.forEach((photo) => {
        const focus = smoothstep((start - photo.getBoundingClientRect().top) / range);
        const blur = `${(9 * (1 - focus)).toFixed(2)}px`;
        if (photo.style.getPropertyValue("--photo-blur") !== blur) photo.style.setProperty("--photo-blur", blur);
      });
    } else {
      const attentionProgress = sectionProgress(attentionSection, attentionStage.offsetHeight);
      attentionPhotos.forEach((photo, index) => {
        const start = index * .105;
        const focus = smoothstep((attentionProgress - start) / .16);
        photo.style.setProperty("--photo-blur", `${(16 * (1 - focus)).toFixed(2)}px`);
      });
    }
  }

  function requestScrollUpdate() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(updateOnScroll);
  }

  appSection.addEventListener("deos:app-screen", (event) => {
    const index = event.detail;
    if (!Number.isInteger(index) || index < 0 || index >= appScreens.length || index === activeAppStep) return;
    const { start, travel } = appTimeline();
    // A thumbnail selects a point on the same timeline; the next wheel/touch
    // input resumes from that point instead of undoing a separate manual state.
    window.scrollTo({ top: start + travel * (index + .5) / appScreens.length, behavior: "instant" });
    setAppStep(index);
    requestScrollUpdate();
  });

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
  [...devicePins, ...deviceSteps].forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.feature);
      const sectionTop = window.scrollY + deviceSection.getBoundingClientRect().top;
      const travel = Math.max(0, deviceSection.offsetHeight - deviceStage.offsetHeight);
      if (devicePins.includes(button)) deviceSteps[index].focus({ preventScroll: true });
      window.scrollTo({
        top: sectionTop + travel * poseStops[index],
        behavior: reducedMotion.matches ? "instant" : "smooth"
      });
    });
  });
  deviceCanvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    disableDeviceRenderer();
    queuePose();
  });
  deviceCanvas.addEventListener("webglcontextrestored", enableDeviceRenderer);
  deviceImage.addEventListener("load", queuePose);
  enableDeviceRenderer();
  const onDeviceResize = () => {
    modelLayoutDirty = true;
    requestScrollUpdate();
    queuePose();
  };
  if ("ResizeObserver" in window) {
    new ResizeObserver(onDeviceResize).observe(deviceStage);
  }
  reducedMotion.addEventListener("change", onDeviceResize);

  faqItems.forEach((item) => {
    const summary = item.querySelector("summary");
    let animation;
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      const startHeight = item.getBoundingClientRect().height;
      if (animation) animation.cancel();
      const closing = item.open && !item.classList.contains("is-closing");
      item.classList.toggle("is-closing", closing);
      if (!closing) item.open = true;
      item.style.height = "auto";
      const expandedHeight = item.getBoundingClientRect().height;
      const endHeight = closing ? summary.getBoundingClientRect().height + 2 : expandedHeight;
      item.style.height = `${startHeight}px`;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        item.open = !closing;
        item.classList.remove("is-closing");
        item.style.height = "";
        return;
      }
      animation = item.animate(
        { height: [`${startHeight}px`, `${endHeight}px`] },
        { duration: 360, easing: "cubic-bezier(.22, 1, .36, 1)" }
      );
      animation.onfinish = () => {
        item.open = !closing;
        item.classList.remove("is-closing");
        item.style.height = "";
        animation = null;
      };
    });
  });

  const sensor = document.querySelector(".order-sensor__image");
  const hit = document.querySelector(".order-sensor__hit");
  let sensorNudge;
  hit.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch" || reducedMotion.matches || sensorNudge?.playState === "running") return;
    sensorNudge = sensor.animate([
      { transform: "translate(0,0) rotate(0)" },
      { transform: "translate(6px,-3px) rotate(2.2deg)", offset: .16 },
      { transform: "translate(-4px,2px) rotate(-1.3deg)", offset: .43 },
      { transform: "translate(1.5px,-1px) rotate(.55deg)", offset: .69 },
      { transform: "translate(0,0) rotate(0)" }
    ], { duration: 680, easing: "ease-out" });
  });

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", onDeviceResize, { passive: true });
  updateOnScroll();
})();
