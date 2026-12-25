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

  const hide = () => preview.classList.remove("is-visible");
  const show = (link: HTMLAnchorElement) => {
    const source = link.dataset.preview;
    if (!desktop.matches || panel.inert || !source) return;

    image.src = source;
    domain.textContent = link.hostname;
    const rect = link.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    const margin = preview.offsetHeight / 2 + 16;
    const top = Math.max(margin, Math.min(center, panel.clientHeight - margin));
    preview.style.top = `${top}px`;
    preview.classList.add("is-visible");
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
