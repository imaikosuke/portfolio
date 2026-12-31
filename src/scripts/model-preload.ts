// Leave the first paint and initial resources alone. Stagger the WebGL
// contexts so their first draws don't all land in the same idle period.
export function preloadModel(
  signal: AbortSignal,
  delay: number,
  prepare: () => Promise<unknown>,
) {
  const run = () => {
    if (signal.aborted) return;
    prepare().catch(() => {
      // A speculative failure is silent. Opening the model retries it.
    });
  };
  const schedule = () => {
    const timer = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === "function") {
        const idle = window.requestIdleCallback(run, { timeout: 2000 });
        signal.addEventListener("abort", () => {
          window.cancelIdleCallback(idle);
        });
      } else run();
    }, delay);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
    });
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true, signal });
}
