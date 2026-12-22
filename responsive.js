(() => {
  const phone = window.matchMedia("(max-width: 640px)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const app = document.querySelector(".app-section");
  const display = app?.querySelector(".app-phone");
  const appButtons = [...(app?.querySelectorAll(".mobile-app-tabs button") || [])];

  const chooseScreen = (index) => {
    if (index < 0 || index >= appButtons.length) return;
    app.dispatchEvent(new CustomEvent("deos:app-screen", { detail: index }));
  };
  appButtons.forEach((button, index) => {
    button.addEventListener("click", () => chooseScreen(index));
    button.addEventListener("keydown", (event) => {
      const offset = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 :
        ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 0;
      if (!offset) return;
      event.preventDefault();
      const next = (index + offset + appButtons.length) % appButtons.length;
      appButtons[next].focus({ preventScroll: true });
      chooseScreen(next);
    });
  });
  let gesture;
  display?.addEventListener("pointerdown", (event) => {
    if (!phone.matches || event.pointerType === "mouse") return;
    gesture = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  display?.addEventListener("pointercancel", () => { gesture = null; });
  display?.addEventListener("pointerup", (event) => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) < 33 || Math.abs(dx) < Math.abs(dy) * 1.45) return;
    const current = appButtons.findIndex((button) => button.getAttribute("aria-pressed") === "true");
    chooseScreen(Math.max(0, current) + (dx < 0 ? 1 : -1));
  });

  const tabs = [...document.querySelectorAll(".mobile-pricing-tabs button")];
  const rail = document.querySelector(".pricing-grid");
  const cards = [...(rail?.children || [])];
  let selected = 1;
  let scrollFrame = 0;
  let railTarget = null;
  let targetTimer = 0;
  function paintPlan(index) {
    selected = index;
    tabs.forEach((button, number) => button.setAttribute("aria-pressed", String(number === index)));
  }
  function cardLeft(index) { return cards[index].offsetLeft - cards[0].offsetLeft; }
  function choosePlan(index, behavior) {
    if (!phone.matches || !rail || !cards[index]) return;
    paintPlan(index);
    railTarget = index;
    window.clearTimeout(targetTimer);
    targetTimer = window.setTimeout(() => { railTarget = null; }, 700);
    rail.scrollTo({ left: cardLeft(index), behavior: behavior || (reduced.matches ? "instant" : "smooth") });
  }
  function trackPlan() {
    scrollFrame = 0;
    if (!phone.matches || !rail || !cards.length) return;
    const targetReached = railTarget !== null && Math.abs(rail.scrollLeft - cardLeft(railTarget)) < 2;
    if (railTarget !== null && !targetReached) return;
    if (targetReached) railTarget = null;
    let nearest = 0;
    cards.forEach((card, index) => {
      if (Math.abs(rail.scrollLeft - cardLeft(index)) < Math.abs(rail.scrollLeft - cardLeft(nearest))) nearest = index;
    });
    paintPlan(nearest);
  }
  rail?.addEventListener("scroll", () => {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(trackPlan);
  }, { passive: true });
  rail?.addEventListener("pointerdown", () => { railTarget = null; }, { passive: true });
  rail?.addEventListener("wheel", () => { railTarget = null; }, { passive: true });
  tabs.forEach((button, index) => {
    button.addEventListener("click", () => choosePlan(index));
    button.addEventListener("keydown", (event) => {
      const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!offset) return;
      event.preventDefault();
      const next = (index + offset + tabs.length) % tabs.length;
      tabs[next].focus({ preventScroll: true });
      choosePlan(next);
    });
  });
  const syncRail = () => { if (phone.matches) choosePlan(selected, "instant"); };
  phone.addEventListener("change", syncRail);
  if ("ResizeObserver" in window && rail) new ResizeObserver(syncRail).observe(rail);
  syncRail();

  const reviews = document.querySelector(".reviews-track");
  const reviewCards = [...(reviews?.children || [])];
  let reviewFrame = 0;
  function paintReview() {
    reviewFrame = 0;
    if (!phone.matches || !reviewCards.length) return;
    const offsets = reviewCards.map((card) => card.offsetLeft - reviewCards[0].offsetLeft);
    let nearest = 0;
    offsets.forEach((offset, index) => {
      if (Math.abs(reviews.scrollLeft - offset) < Math.abs(reviews.scrollLeft - offsets[nearest])) nearest = index;
    });
    reviewCards.forEach((card, index) => card.classList.toggle("is-mobile-review-active", index === nearest));
  }
  reviews?.addEventListener("scroll", () => {
    if (!reviewFrame) reviewFrame = window.requestAnimationFrame(paintReview);
  }, { passive: true });
  phone.addEventListener("change", paintReview);
  paintReview();

  const menuToggle = document.querySelector(".menu-toggle");
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
      menuToggle.click();
      menuToggle.focus({ preventScroll: true });
    }
  });
})();
