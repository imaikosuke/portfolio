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

async function settleSignature(signature: SVGSVGElement) {
  const from = signature.getBoundingClientRect();
  root.dataset.homeIntro = "settling";
  const to = signature.getBoundingClientRect();
  if (from.width === 0 || to.width === 0 || from.width === to.width) return;
  await signature.animate(
    [
      { transform: `scale(${String(from.width / to.width)})` },
      { transform: "none" },
    ],
    { duration: 550, easing: "cubic-bezier(.22, 1, .36, 1)" },
  ).finished;
}

let greetingVisible = false;

function isHome(url: URL) {
  return (url.pathname.replace(/\/$/, "") || "/") === "/";
}

function transitionUrl(event: Event, key: "from" | "to") {
  if (!(key in event)) return;
  const value: unknown = Reflect.get(event, key);
  return value instanceof URL ? value : undefined;
}

// Home → Home still swaps the page. Keep the character out of that transition.
function markHomeStay(event: Event) {
  const from = transitionUrl(event, "from");
  const to = transitionUrl(event, "to");
  if (from && to && isHome(from) && isHome(to)) root.dataset.homeStay = "";
  else delete root.dataset.homeStay;
}

const homeStay = new AbortController();
document.addEventListener("astro:before-preparation", markHomeStay, {
  signal: homeStay.signal,
});
document.addEventListener("astro:before-swap", markHomeStay, {
  signal: homeStay.signal,
});

export function prepareHomeGreeting() {
  const greeting = document.querySelector(".greeting");
  const staying = Boolean(greeting) && greetingVisible;
  greetingVisible = Boolean(greeting);
  if (!greeting) {
    delete root.dataset.homeGreeting;
    delete root.dataset.homeStay;
    return;
  }
  if (root.dataset.homeIntro === "pending") return;
  if (staying) root.dataset.homeStay = "";
  else delete root.dataset.homeStay;
  if (staying || !motionAllowed()) {
    delete root.dataset.homeGreeting;
    return;
  }
  root.dataset.homeGreeting = "pending";
}

export async function mountHomeIntro() {
  const image = document.querySelector<HTMLImageElement>(".greeting img");
  const bubble = document.querySelector<HTMLElement>(".bubble-wrap");
  greetingVisible = Boolean(image);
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
      if (document.contains(signature)) await settleSignature(signature);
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
