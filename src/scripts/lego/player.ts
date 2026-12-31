import { cues } from "./assembly.ts";

function chapter(t: number) {
  if (t < cues.lift) return "開封";
  if (t < cues.plane) return "組み立て";
  if (t < cues.release) return "飛行機";
  if (t < cues.robot) return "組み替え";
  return "ロボット";
}

export function createPlayer(draw: () => void, signal: AbortSignal) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let time = 0;
  let frame = 0;
  let last = 0;
  let playing = false;
  let inView = true;

  // Visibility can suspend the clock without changing the viewer's play/pause choice.
  function schedule() {
    cancelAnimationFrame(frame);
    last = 0;
    frame =
      playing && inView && !document.hidden ? requestAnimationFrame(tick) : 0;
  }

  function pause() {
    playing = false;
    schedule();
  }

  function seek(seconds: number) {
    pause();
    time = seconds;
    draw();
  }

  function tick(now: number) {
    const delta = last ? (now - last) / 1000 : 0;
    last = now;
    time = Math.min(cues.end, time + delta);
    playing = time < cues.end;
    frame = playing ? requestAnimationFrame(tick) : 0;
    draw();
  }

  function toggle() {
    if (playing) {
      seek(time);
      return;
    }
    if (time === cues.end) time = 0;
    playing = true;
    schedule();
    draw();
  }

  function start() {
    pause();
    time = 0;
    if (!reduced.matches) toggle();
    else draw();
  }

  signal.addEventListener("abort", pause);
  document.addEventListener("visibilitychange", schedule, { signal });
  reduced.addEventListener(
    "change",
    () => {
      if (playing && reduced.matches) seek(time);
    },
    { signal },
  );

  return {
    start,
    pause,
    toggle,
    seek,
    setInView(visible: boolean) {
      if (visible === inView) return;
      inView = visible;
      schedule();
    },
    get chapter() {
      return chapter(time);
    },
    get ended() {
      return time === cues.end;
    },
    get time() {
      return time;
    },
    get playing() {
      return playing;
    },
  };
}
