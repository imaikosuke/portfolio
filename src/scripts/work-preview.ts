export function bindWorkPreview(
  panel: HTMLElement,
  history: HTMLElement,
  desktop: MediaQueryList,
  signal: AbortSignal,
) {
  const preview = panel.querySelector<HTMLElement>(".preview");
  const image = preview?.querySelector("img");
  const domain = preview?.querySelector("span");
  if (!preview || !image || !domain) return;

  let pending: Promise<void> | undefined;
  const hide = () => {
    pending = undefined;
    preview.classList.remove("is-visible");
  };

  const show = (link: HTMLAnchorElement) => {
    const source = link.dataset.preview;
    if (!desktop.matches || panel.inert || !source) return;

    hide();
    image.src = source;
    // The browser can still paint the previous image while the new one loads.
    const ready = image.decode();
    pending = ready;
    ready
      .then(() => {
        if (pending !== ready || panel.inert || signal.aborted) return;
        domain.textContent = link.hostname;
        const rect = link.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const margin = preview.offsetHeight / 2 + 16;
        const top = Math.max(
          margin,
          Math.min(center, panel.clientHeight - margin),
        );
        preview.style.top = `${String(top)}px`;
        preview.classList.add("is-visible");
      })
      .catch(() => {
        if (pending === ready) hide();
      });
  };

  for (const link of history.querySelectorAll<HTMLAnchorElement>(
    "a[data-preview]",
  )) {
    link.addEventListener(
      "pointerenter",
      (event) => {
        if (event.pointerType !== "touch") show(link);
      },
      { signal },
    );
    link.addEventListener("pointerleave", hide, { signal });
    link.addEventListener(
      "focus",
      () => {
        if (link.matches(":focus-visible")) show(link);
      },
      { signal },
    );
    link.addEventListener("blur", hide, { signal });
  }
  history.addEventListener("scroll", hide, { signal });
  desktop.addEventListener("change", hide, { signal });
  window.addEventListener("resize", hide, { signal });
}
