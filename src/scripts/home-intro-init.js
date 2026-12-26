// Set the shared About view before the first paint, including on reload.
if (globalThis.document.readyState === "loading") {
  const root = globalThis.document.documentElement;
  const hash = globalThis.location.hash;
  const stacked = hash === "#about+work";
  if (
    hash === "#about" ||
    (stacked && !globalThis.matchMedia("(min-width: 1024px)").matches)
  ) {
    root.dataset.directAbout = "";
    const observer = new MutationObserver(() => {
      const panel = globalThis.document.getElementById("about-panel");
      const toggle = globalThis.document.querySelector(
        '[aria-controls="about-panel"]',
      );
      if (!panel || !toggle) return;
      panel.inert = false;
      toggle.ariaExpanded = "true";
      observer.disconnect();
    });
    observer.observe(root, { childList: true, subtree: true });
  } else if (
    globalThis.matchMedia("(prefers-reduced-motion: no-preference)").matches
  ) {
    if (hash === "#work" || stacked) root.dataset.homeGreeting = "pending";
    else root.dataset.homeIntro = "pending";
  }
}
