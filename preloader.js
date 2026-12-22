(() => {
  const page = document.documentElement;
  const loader = document.querySelector(".deos-preloader");
  const boot = window.deosPreloaderBoot;
  if (!boot || !loader || !page.classList.contains("deos-loading")) return;

  const meter = loader.querySelector("[role=progressbar]");
  const label = meter.querySelector("span");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const input = new AbortController();
  const inertSections = [...document.querySelectorAll("body > header, body > main, body > footer")]
    .filter((node) => !node.inert);
  inertSections.forEach((node) => { node.inert = true; });
  const consume = (event) => { if (event.cancelable) event.preventDefault(); };
  const keys = new Set([" ", "Tab", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);
  const inputOptions = { capture: true, passive: false, signal: input.signal };
  window.addEventListener("wheel", consume, inputOptions);
  window.addEventListener("touchmove", consume, inputOptions);
  window.addEventListener("keydown", (event) => { if (keys.has(event.key)) consume(event); }, inputOptions);

  const startedAt = performance.now();
  const minimumVisible = 1020;
  let finishTimer;
  let holdTimer;
  let closed = false;
  let fallbackTimer;
  const dispose = () => {
    window.clearTimeout(finishTimer);
    window.clearTimeout(holdTimer);
    window.clearTimeout(fallbackTimer);
    input.abort();
    inertSections.forEach((node) => { node.inert = false; });
    boot.release();
  };
  const finish = (state) => {
    if (closed) return;
    closed = true;
    loader.dataset.status = state;
    if (reduced.matches || document.visibilityState === "hidden") {
      dispose();
      return;
    }
    const fade = () => {
      if (!page.classList.contains("deos-loading")) return dispose();
      loader.classList.add("is-leaving");
      loader.addEventListener("transitionend", (event) => {
        if (event.target === loader && event.propertyName === "opacity") dispose();
      }, { once: true });
    };
    const begin = () => {
      requestAnimationFrame(() => requestAnimationFrame(fade));
      fallbackTimer = window.setTimeout(dispose, 560);
    };
    const hold = state === "ready" ? Math.max(0, minimumVisible - (performance.now() - startedAt)) : 0;
    if (hold) holdTimer = window.setTimeout(begin, hold);
    else begin();
  };
  document.addEventListener("deos:preloader-expired", dispose, { once: true });
  window.addEventListener("pageshow", (event) => { if (event.persisted) dispose(); }, { signal: input.signal });
  finishTimer = window.setTimeout(() => finish("timeout"), 7500);

  const waitResource = (element) => {
    if (boot.states.has(element)) return Promise.resolve(boot.states.get(element));
    if (element.tagName === "LINK" && element.sheet) return Promise.resolve(true);
    return new Promise((resolve) => {
      const cleanup = () => {
        element.removeEventListener("load", ready);
        element.removeEventListener("error", failed);
      };
      const ready = () => { cleanup(); resolve(true); };
      const failed = () => { cleanup(); resolve(false); };
      element.addEventListener("load", ready, { once: true });
      element.addEventListener("error", failed, { once: true });
    });
  };
  const waitImage = async (image) => {
    if (!image.complete && !await waitResource(image)) return false;
    if (!image.naturalWidth) return false;
    if (typeof image.decode === "function") {
      try { await image.decode(); } catch { return image.naturalWidth > 0; }
    }
    return true;
  };
  const displayed = (node) => node && window.getComputedStyle(node).display !== "none";

  const start = () => {
    const files = [...document.querySelectorAll("[data-deos-critical]")].map(waitResource);
    const images = [...document.querySelectorAll(".brand img, .hero img")].filter((image) =>
      displayed(image.closest(".reveal-window") ?? image.parentElement));
    const backgrounds = new Set();
    document.querySelectorAll(".hero-grain, .site-header .menu-toggle").forEach((node) => {
      if (!displayed(node)) return;
      const paint = window.getComputedStyle(node).backgroundImage;
      for (const match of paint.matchAll(/url\((["']?)(.*?)\1\)/g)) backgrounds.add(match[2]);
    });
    backgrounds.forEach((url) => {
      const image = new Image();
      image.src = url;
      images.push(image);
    });
    const jobs = [...files, ...images.map(waitImage)];
    if (document.fonts) {
      jobs.push(document.fonts.load('450 48px "TT Firs Neue Edu"', "Дэос 0123456789%")
        .then((faces) => faces.length > 0));
    }
    let outstanding = jobs.length;
    let loaded = 0;
    const advance = (ready) => {
      if (closed) return;
      if (ready) loaded++;
      outstanding--;
      const percent = Math.floor(100 * loaded / jobs.length);
      meter.setAttribute("aria-valuenow", String(percent));
      label.textContent = percent + "%";
      if (!outstanding) finish(loaded === jobs.length ? "ready" : "degraded");
    };
    jobs.forEach((job) => Promise.resolve(job).then(advance, () => advance(false)));
    if (!outstanding) finish("ready");
  };

  try { start(); } catch { finish("degraded"); }
})();
