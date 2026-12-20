const root = document.documentElement;

async function writeSignature(signature: SVGSVGElement) {
  const strokes = [...signature.querySelectorAll("path")];
  const lengths = strokes.map((path) => path.getTotalLength());
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let delay = 0;
  const animations = strokes.map((path, index) => {
    const length = lengths[index] + 1;
    const duration = Math.max(45, (length / total) * 1650);
    const animation = path.animate(
      {
        strokeDasharray: [length, length],
        strokeDashoffset: [length, 0],
      },
      { duration, delay, fill: "backwards" },
    );
    delay += duration + 24;
    return animation.finished;
  });
  await Promise.all(animations);
}

async function moveToHeader(signature: SVGSVGElement) {
  const dock = () => {
    root.dataset.homeIntro = "moving";
  };
  if (document.startViewTransition) {
    signature.style.viewTransitionName = "signature";
    const transition = document.startViewTransition(dock);
    await transition.finished;
    signature.style.removeProperty("view-transition-name");
    return;
  }

  const from = signature.getBoundingClientRect();
  dock();
  const to = signature.getBoundingClientRect();
  await signature.animate(
    [
      {
        transformOrigin: "top left",
        transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.width / to.width})`,
      },
      { transformOrigin: "top left", transform: "none" },
    ],
    { duration: 780, easing: "cubic-bezier(.65, 0, .16, 1)" },
  ).finished;
}

export async function mountHomeIntro() {
  if (root.dataset.homeIntro !== "pending") return;
  const image = document.querySelector<HTMLImageElement>(".greeting img");
  const bubble = document.querySelector<HTMLElement>(".bubble-wrap");
  const signature = document.querySelector<SVGSVGElement>(".signature");
  if (!image || !bubble || !signature) {
    delete root.dataset.homeIntro;
    return;
  }

  try {
    await image.decode();
    if (!signature.isConnected) return;
    root.dataset.homeIntro = "entering";
    await image.animate(
      [{ transform: "translate(-100%, 100%)" }, { transform: "none" }],
      { duration: 850, easing: "cubic-bezier(.37, 0, .14, 1)" },
    ).finished;
    if (!signature.isConnected) return;

    root.dataset.homeIntro = "greeting";
    await bubble.animate(
      [
        { opacity: 0, transform: "scale(.6)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 320, easing: "cubic-bezier(.34, 1.56, .64, 1)" },
    ).finished;
    if (!signature.isConnected) return;

    root.dataset.homeIntro = "writing";
    await writeSignature(signature);
    await new Promise((resolve) => setTimeout(resolve, 600));
    if (signature.isConnected) await moveToHeader(signature);
  } catch (error) {
    console.warn("Home intro skipped", error);
  } finally {
    delete root.dataset.homeIntro;
  }
}
