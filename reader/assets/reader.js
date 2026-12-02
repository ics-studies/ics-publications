(() => {
  const body = document.body;
  const root = document.documentElement;
  const progress = document.querySelector("#reading-progress");
  const progressBar = document.querySelector(".reader-progress span");
  const topButton = document.querySelector(".back-to-top");
  const tocToggle = document.querySelector("#toc-toggle");
  const tocBackdrop = document.querySelector(".toc-backdrop");
  const sizeIncrease = document.querySelector("#font-increase");
  const sizeDecrease = document.querySelector("#font-decrease");
  const widthToggle = document.querySelector("#width-toggle");

  const setStored = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Reading remains usable when storage is unavailable.
    }
  };

  const getStored = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const sizes = ["default", "large", "larger"];
  const savedSize = getStored("ics-reader-font-size");
  if (sizes.includes(savedSize)) {
    body.dataset.fontSize = savedSize;
  }

  const savedWidth = getStored("ics-reader-width");
  if (savedWidth === "wide") {
    body.dataset.width = "wide";
  }

  const syncControls = () => {
    const currentSize = sizes.indexOf(body.dataset.fontSize || "default");
    if (sizeDecrease) sizeDecrease.disabled = currentSize <= 0;
    if (sizeIncrease) sizeIncrease.disabled = currentSize >= sizes.length - 1;
    if (widthToggle) {
      widthToggle.setAttribute(
        "aria-pressed",
        String((body.dataset.width || "standard") === "wide"),
      );
    }
  };

  sizeDecrease?.addEventListener("click", () => {
    const index = Math.max(0, sizes.indexOf(body.dataset.fontSize || "default") - 1);
    body.dataset.fontSize = sizes[index];
    setStored("ics-reader-font-size", sizes[index]);
    syncControls();
  });

  sizeIncrease?.addEventListener("click", () => {
    const current = Math.max(0, sizes.indexOf(body.dataset.fontSize || "default"));
    const index = Math.min(sizes.length - 1, current + 1);
    body.dataset.fontSize = sizes[index];
    setStored("ics-reader-font-size", sizes[index]);
    syncControls();
  });

  widthToggle?.addEventListener("click", () => {
    const next = (body.dataset.width || "standard") === "wide" ? "standard" : "wide";
    body.dataset.width = next;
    setStored("ics-reader-width", next);
    syncControls();
  });

  const closeToc = () => {
    body.classList.remove("toc-open");
    tocToggle?.setAttribute("aria-expanded", "false");
  };

  tocToggle?.addEventListener("click", () => {
    const open = body.classList.toggle("toc-open");
    tocToggle.setAttribute("aria-expanded", String(open));
  });

  tocBackdrop?.addEventListener("click", closeToc);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeToc();
  });

  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    root.style.setProperty("--progress", `${value.toFixed(2)}%`);
    topButton?.classList.toggle("visible", window.scrollY > 700);
  };

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  topButton?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  syncControls();
})();
