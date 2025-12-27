export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden pt-16 pb-20">
      {/* Big faint wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 left-1/2 w-screen -translate-x-1/2 select-none"
      >
        <div className="flex justify-center overflow-hidden">
          <div className="translate-y-[0.28em] text-[clamp(4.5rem,18vw,16rem)] leading-none font-semibold tracking-tighter whitespace-nowrap">
            <span className="from-foreground/12 bg-linear-to-b to-transparent bg-clip-text text-transparent">
              imaikosuke
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
