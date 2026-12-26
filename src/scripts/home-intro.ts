const root = document.documentElement;

function motionAllowed() {
  return matchMedia("(prefers-reduced-motion: no-preference)").matches;
}

async function playGreeting(
  image: HTMLImageElement,
  bubble: HTMLElement,
  setPhase: (phase: "entering" | "greeting") => void,
) {
  await image.decode();
  if (!document.contains(image)) return false;
  setPhase("entering");
  await image.animate(
    [{ transform: "translate(-100%, 100%)" }, { transform: "none" }],
    { duration: 850, easing: "cubic-bezier(.37, 0, .14, 1)" },
  ).finished;
  if (!document.contains(image)) return false;

  setPhase("greeting");
  await bubble.animate(
    [
      { opacity: 0, transform: "scale(.6)" },
      { opacity: 1, transform: "scale(1)" },
    ],
    { duration: 320, easing: "cubic-bezier(.34, 1.56, .64, 1)" },
  ).finished;
  return document.contains(image);
}

async function writeSignature(signature: SVGSVGElement) {
  const strokes = [...signature.querySelectorAll("path")];
  const paths = strokes.map((path) => ({
    path,
    length: path.getTotalLength(),
  }));
  const total = paths.reduce((sum, { length }) => sum + length, 0);
  let delay = 0;
  const animations = paths.map(({ path, length: pathLength }) => {
    const length = pathLength + 1;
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
  if ("startViewTransition" in document) {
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
        transform: `translate(${String(from.x - to.x)}px, ${String(from.y - to.y)}px) scale(${String(from.width / to.width)})`,
      },
      { transformOrigin: "top left", transform: "none" },
    ],
    { duration: 780, easing: "cubic-bezier(.65, 0, .16, 1)" },
  ).finished;
}

export function prepareHomeGreeting() {
  if (!document.querySelector(".greeting")) {
    delete root.dataset.homeGreeting;
    return;
  }
  if (root.dataset.homeIntro === "pending") return;
  if (!motionAllowed()) return;
  root.dataset.homeGreeting = "pending";
}

export async function mountHomeIntro() {
  const image = document.querySelector<HTMLImageElement>(".greeting img");
  const bubble = document.querySelector<HTMLElement>(".bubble-wrap");
  if (root.dataset.homeIntro === "pending") {
    const signature = document.querySelector<SVGSVGElement>(".signature");
    if (!image || !bubble || !signature) {
      delete root.dataset.homeIntro;
      return;
    }

    try {
      const greeted = await playGreeting(image, bubble, (phase) => {
        root.dataset.homeIntro = phase;
      });
      if (!greeted || !document.contains(signature)) return;

      root.dataset.homeIntro = "writing";
      await writeSignature(signature);
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 600);
      });
      if (document.contains(signature)) await moveToHeader(signature);
    } finally {
      delete root.dataset.homeIntro;
    }
    return;
  }

  if (root.dataset.homeGreeting !== "pending") return;
  if (!image || !bubble) {
    delete root.dataset.homeGreeting;
    return;
  }

  try {
    await playGreeting(image, bubble, (phase) => {
      root.dataset.homeGreeting = phase;
    });
  } finally {
    delete root.dataset.homeGreeting;
  }
}
