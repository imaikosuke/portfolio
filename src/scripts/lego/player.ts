import { cues } from "./assembly.ts";

function timestamp(t: number) {
  return "0:" + String(Math.floor(t)).padStart(2, "0");
}

function chapter(t: number) {
  if (t < cues.lift) return "開封";
  if (t < cues.plane) return "組み立て";
  if (t < cues.release) return "飛行機";
  if (t < cues.robot) return "組み替え";
  return "ロボット";
}

function elements(controls: HTMLElement) {
  const button = controls.querySelector("button");
  const slider = controls.querySelector("input");
  const clock = controls.querySelector("span");
  if (!button || !slider || !clock)
    throw new Error("Missing playback controls");
  return { button, slider, clock };
}

export function createPlayer(
  controls: HTMLElement,
  title: HTMLElement,
  draw: () => void,
  signal: AbortSignal,
) {
  const { button, slider, clock } = elements(controls);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  slider.max = String(cues.end);
  let time = 0;
  let frame = 0;
  let last = 0;

  function update() {
    const name = chapter(time);
    if (title.textContent !== name) title.textContent = name;
    slider.value = String(time);
    const label = timestamp(time) + " / " + timestamp(cues.end);
    if (clock.textContent !== label) clock.textContent = label;
    const description = name + " " + timestamp(time);
    if (slider.getAttribute("aria-valuetext") !== description)
      slider.setAttribute("aria-valuetext", description);
    const action = frame ? "一時停止" : time === cues.end ? "もう一度" : "再生";
    if (button.textContent !== action) button.textContent = action;
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function seek(seconds: number) {
    pause();
    time = seconds;
    update();
    draw();
  }

  function tick(now: number) {
    const delta = last ? (now - last) / 1000 : 0;
    last = now;
    time = Math.min(cues.end, time + delta);
    frame = time < cues.end ? requestAnimationFrame(tick) : 0;
    update();
    draw();
  }

  function toggle() {
    if (frame) {
      seek(time);
      return;
    }
    if (time === cues.end) time = 0;
    last = 0;
    frame = requestAnimationFrame(tick);
    update();
  }

  function start() {
    pause();
    time = 0;
    if (!reduced.matches) toggle();
    else update();
  }

  button.addEventListener("click", toggle);
  slider.addEventListener("input", () => {
    seek(slider.valueAsNumber);
  });
  // Keep the current frame while the viewer is away.
  document.addEventListener(
    "visibilitychange",
    () => {
      last = 0;
    },
    { signal },
  );
  reduced.addEventListener(
    "change",
    () => {
      if (frame && reduced.matches) seek(time);
    },
    { signal },
  );

  return {
    start,
    pause,
    toggle,
    seek,
    get time() {
      return time;
    },
    get playing() {
      return Boolean(frame);
    },
  };
}
