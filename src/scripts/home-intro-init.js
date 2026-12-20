// Run synchronously before the first paint, only on a fresh Home load.
if (
  globalThis.document.readyState === "loading" &&
  globalThis.matchMedia("(prefers-reduced-motion: no-preference)").matches
) {
  globalThis.document.documentElement.dataset.homeIntro = "pending";
}
