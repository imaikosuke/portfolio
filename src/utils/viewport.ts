export function observeDesktop(
  onChange: (isDesktop: boolean) => void,
  signal: AbortSignal,
) {
  const desktop = matchMedia("(min-width: 1024px)");
  const update = () => {
    onChange(desktop.matches);
  };
  desktop.addEventListener("change", update, { signal });
  update();
  return desktop;
}
