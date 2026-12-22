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
  finishTimer = window.setTimeout(() => finish("timeout"), 10000);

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
  const assetURL = (url) => new URL(url, document.baseURI).href;
  const imageKey = (image) => {
    if (image.currentSrc) return assetURL(image.currentSrc);
    // A picture's currentSrc can still be empty while its selected file is in flight.
    const picture = image.parentElement;
    const source = picture?.tagName === "PICTURE" && [...picture.children].find((item) =>
      item.tagName === "SOURCE" && (!item.media || window.matchMedia(item.media).matches));
    const set = source?.srcset || image.srcset;
    if (set) {
      const candidate = set.trim().split(/\s+/)[0];
      // Never pick a different density candidate on the browser's behalf.
      return set.includes(",") || /\s/.test(set.trim()) ? image : assetURL(candidate);
    }
    return image.src ? assetURL(image.src) : image;
  };

  const startupImages = () => {
    const images = new Map();
    const backgrounds = new Set();
    const readPaint = (style) => {
      for (const value of [style.backgroundImage, style.maskImage, style.content]) {
        if (!value) continue;
        for (const match of value.matchAll(/url\((["']?)(.*?)\1\)/g)) {
          if (match[2] && !match[2].startsWith("data:")) backgrounds.add(assetURL(match[2]));
        }
      }
    };
    const scan = (node) => {
      const style = window.getComputedStyle(node);
      if (style.display === "none") return;
      if (style.visibility !== "hidden") {
        if (node.tagName === "IMG" && (node.src || node.srcset)) {
          const key = imageKey(node);
          if (!images.has(key)) images.set(key, node);
        }
        readPaint(style);
        for (const pseudo of ["::before", "::after"]) {
          const layer = window.getComputedStyle(node, pseudo);
          if (layer.content !== "none" && layer.content !== "normal" &&
              layer.display !== "none" && layer.visibility !== "hidden") readPaint(layer);
        }
      }
      for (const child of node.children) scan(child);
    };
    // Only the opening sequence blocks entry, not the gallery, app, or footer.
    document.querySelectorAll(".deos-preloader__mark, .site-header, .hero, .story, .device-section, .scenarios-section").forEach(scan);
    const jobs = [...images.values()].map((image) => {
      if (image.loading === "lazy") image.loading = "eager";
      return waitImage(image);
    });
    for (const url of backgrounds) {
      if (images.has(url)) continue;
      const image = new Image();
      image.src = url;
      jobs.push(waitImage(image));
    }
    return jobs;
  };

  const start = () => {
    const files = [...document.querySelectorAll("[data-deos-critical]")].map(waitResource);
    const jobs = [...files, ...startupImages()];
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
