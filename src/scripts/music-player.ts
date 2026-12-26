import { formatTime, tracks } from "../data/music";

class MusicPlayer extends HTMLElement {
  connectedCallback() {
    // Astro replaces the incoming <audio> after attaching the new page.
    queueMicrotask(() => {
      if (this.isConnected) this.initPlayer();
    });
  }

  private requireElement<T extends Element>(
    selector: string,
    type: new () => T,
  ) {
    const element = this.querySelector(selector);
    if (!(element instanceof type))
      throw new Error(`Invalid player element: ${selector}`);
    return element;
  }

  private initPlayer() {
    const audio = this.requireElement("audio", HTMLAudioElement);
    const captions = this.requireElement("track", HTMLTrackElement);
    const play = this.requireElement(".play", HTMLButtonElement);
    const seek = this.requireElement(".seek", HTMLInputElement);
    const elapsed = this.requireElement(".elapsed", HTMLElement);
    const duration = this.requireElement(".duration", HTMLElement);
    const volume = this.requireElement(".volume input", HTMLInputElement);
    const mute = this.requireElement(".mute", HTMLButtonElement);
    const error = this.requireElement(".error", HTMLElement);
    const toggle = this.requireElement(".queue-toggle", HTMLButtonElement);
    const queue = this.requireElement("ul", HTMLUListElement);
    const title = this.requireElement(".track h3", HTMLElement);
    const artist = this.requireElement(".track p", HTMLElement);
    const buttons = queue.querySelectorAll("button");
    const entries = tracks.map((track, index) => {
      const button = buttons[index];
      if (!button) throw new Error(`Missing queue button for ${track.title}`);
      return { track, button, index };
    });
    const entryAt = (position: number) => {
      const entry = entries[(position + entries.length) % entries.length];
      if (!entry) throw new RangeError("Invalid playlist position");
      return entry;
    };
    let current = entryAt(0);

    const showQueue = (open: boolean) => {
      queue.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      if (open) current.button.focus();
      else toggle.focus();
    };
    toggle.onclick = () => {
      showQueue(Boolean(queue.hidden));
    };
    this.onkeydown = (event) => {
      if (event.key === "Escape" && !queue.hidden) showQueue(false);
    };
    this.addEventListener("focusout", (event) => {
      if (
        !(event.relatedTarget instanceof Node) ||
        !this.contains(event.relatedTarget)
      ) {
        queue.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    const paint = (slider: HTMLInputElement) => {
      slider.style.setProperty(
        "--progress",
        `${String((100 * slider.valueAsNumber) / Number(slider.max))}%`,
      );
    };
    const progress = () => {
      const length = Number.isFinite(audio.duration)
        ? audio.duration
        : current.track.duration;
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

    const start = () => {
      error.textContent = "";
      if (audio.error) audio.load();
      audio.play().catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === "AbortError")
          return;
        error.textContent = "音源を再生できませんでした";
      });
    };
    audio.onplay = audio.onpause = () => {
      play.classList.toggle("playing", !audio.paused);
      play.setAttribute("aria-label", audio.paused ? "再生" : "一時停止");
    };
    play.addEventListener("click", () => {
      if (audio.paused) start();
      else audio.pause();
    });

    const select = (position: number, autoplay = !audio.paused) => {
      const next = entryAt(position);
      current.button.removeAttribute("aria-current");
      current = next;
      current.button.setAttribute("aria-current", "true");
      const { track } = current;
      title.textContent = track.title;
      artist.textContent = track.artist;
      captions.src = track.captions;
      this.querySelectorAll<HTMLImageElement>(".wash, .cover").forEach(
        (img) => (img.src = track.cover),
      );
      error.textContent = "";
      audio.src = track.src;
      audio.load();
      progress();
      if (autoplay) start();
    };
    entries.forEach(({ button, index }) => {
      button.onclick = () => {
        showQueue(false);
        select(index, true);
      };
    });
    audio.onended = () => {
      select(current.index + 1, true);
    };
    this.requireElement(".previous", HTMLButtonElement).addEventListener(
      "click",
      () => {
        select(current.index - 1);
      },
    );
    this.requireElement(".next", HTMLButtonElement).addEventListener(
      "click",
      () => {
        select(current.index + 1);
      },
    );
    this.requireElement(".back", HTMLButtonElement).addEventListener(
      "click",
      () => (audio.currentTime = Math.max(0, audio.currentTime - 10)),
    );
    this.requireElement(".forward", HTMLButtonElement).addEventListener(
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
