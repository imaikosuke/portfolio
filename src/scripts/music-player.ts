import { formatTime, tracks } from "../data/music";

class MusicPlayer extends HTMLElement {
  connectedCallback() {
    // Astro replaces the incoming <audio> after attaching the new page.
    queueMicrotask(() => {
      if (this.isConnected) this.initPlayer();
    });
  }

  private initPlayer() {
    const audio = this.querySelector("audio")!;
    const play = this.querySelector("button.play")!;
    const seek = this.querySelector<HTMLInputElement>(".seek")!;
    const elapsed = this.querySelector(".elapsed")!;
    const duration = this.querySelector(".duration")!;
    const volume = this.querySelector<HTMLInputElement>(".volume input")!;
    const mute = this.querySelector(".mute")!;
    const error = this.querySelector(".error")!;
    const toggle = this.querySelector<HTMLButtonElement>(".queue-toggle")!;
    const queue = this.querySelector("ul")!;
    const buttons = queue.querySelectorAll("button");
    let index = 0;

    const showQueue = (open: boolean) => {
      queue.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      if (open) buttons[index].focus();
      else toggle.focus();
    };
    toggle.onclick = () => showQueue(Boolean(queue.hidden));
    this.onkeydown = (event) => {
      if (event.key === "Escape" && !queue.hidden) showQueue(false);
    };
    this.addEventListener("focusout", (event) => {
      if (!this.contains(event.relatedTarget as Node)) {
        queue.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    const paint = (slider: HTMLInputElement) => {
      slider.style.setProperty(
        "--progress",
        `${(100 * slider.valueAsNumber) / Number(slider.max)}%`,
      );
    };
    const progress = () => {
      const length = Number.isFinite(audio.duration)
        ? audio.duration
        : tracks[index].duration;
      seek.max = String(length);
      seek.valueAsNumber = audio.currentTime;
      elapsed.textContent = formatTime(audio.currentTime);
      duration.textContent = formatTime(length);
      seek.setAttribute(
        "aria-valuetext",
        `${elapsed.textContent} / ${duration.textContent}`,
      );
      paint(seek);
    };
    audio.onloadedmetadata = audio.ontimeupdate = progress;
    seek.oninput = () => {
      audio.currentTime = seek.valueAsNumber;
      progress();
    };

    const start = async () => {
      error.textContent = "";
      try {
        if (audio.error) audio.load();
        await audio.play();
      } catch (reason) {
        if (reason instanceof DOMException && reason.name === "AbortError")
          return;
        error.textContent = "音源を再生できませんでした";
      }
    };
    audio.onplay = audio.onpause = () => {
      play.classList.toggle("playing", !audio.paused);
      play.setAttribute("aria-label", audio.paused ? "再生" : "一時停止");
    };
    play.addEventListener("click", () =>
      audio.paused ? start() : audio.pause(),
    );

    const select = (position: number, autoplay = !audio.paused) => {
      buttons[index].removeAttribute("aria-current");
      index = (position + tracks.length) % tracks.length;
      buttons[index].setAttribute("aria-current", "true");
      const track = tracks[index];
      this.querySelector("h3")!.textContent = track.title;
      this.querySelector("p")!.textContent = track.artist;
      this.querySelectorAll<HTMLImageElement>(".wash, .cover").forEach(
        (img) => (img.src = track.cover),
      );
      error.textContent = "";
      audio.src = track.src;
      audio.load();
      progress();
      if (autoplay) void start();
    };
    buttons.forEach((button, i) => {
      button.onclick = () => {
        showQueue(false);
        select(i, true);
      };
    });
    audio.onended = () => select(index + 1, true);
    this.querySelector(".previous")!.addEventListener("click", () =>
      select(index - 1),
    );
    this.querySelector(".next")!.addEventListener("click", () =>
      select(index + 1),
    );
    this.querySelector(".back")!.addEventListener(
      "click",
      () => (audio.currentTime = Math.max(0, audio.currentTime - 10)),
    );
    this.querySelector(".forward")!.addEventListener(
      "click",
      () =>
        (audio.currentTime = Math.min(
          Number(seek.max),
          audio.currentTime + 10,
        )),
    );

    const syncVolume = () => {
      volume.valueAsNumber = audio.muted ? 0 : Math.round(audio.volume * 100);
      mute.setAttribute("aria-pressed", String(volume.valueAsNumber === 0));
      paint(volume);
    };
    audio.onvolumechange = syncVolume;
    audio.volume = volume.valueAsNumber / 100;
    volume.oninput = () => {
      audio.muted = false;
      audio.volume = volume.valueAsNumber / 100;
      syncVolume();
    };
    mute.addEventListener("click", () => {
      audio.muted = volume.valueAsNumber > 0;
      if (!audio.volume) audio.volume = 0.65;
    });
    progress();
  }

  disconnectedCallback() {
    this.querySelector("audio")?.pause();
  }
}
customElements.define("music-player", MusicPlayer);
