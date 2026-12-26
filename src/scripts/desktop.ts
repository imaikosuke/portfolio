const isMobile = () =>
  matchMedia("(max-width: 760px) and (orientation: portrait)").matches;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function mountDesktop(root: ParentNode = document) {
  const stage = root.querySelector<HTMLElement>("[data-home-stage]");
  if (!stage || stage.dataset.desktopReady === "1") return;
  stage.dataset.desktopReady = "1";

  const origin = stage.querySelector<HTMLElement>(".stage__origin");
  const files = [...stage.querySelectorAll<HTMLAnchorElement>(".logos .file")];
  if (!origin || !files.length) return;

  const fit = () => {
    const [bw, bh] = isMobile() ? [350, 770] : [940, 640];
    origin.style.setProperty(
      "--s",
      Math.min(1, stage.clientWidth / bw, stage.clientHeight / bh).toFixed(3),
    );
  };
  fit();
  const events = new AbortController();
  const { signal } = events;
  document.addEventListener(
    "astro:before-swap",
    () => {
      events.abort();
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    },
    { once: true },
  );
  addEventListener("resize", fit, { signal });

  const clearSel = () => {
    files.forEach((file) => {
      file.classList.remove("is-selected");
    });
  };
  const open = (file: HTMLAnchorElement) => {
    if (file.target === "_blank") window.open(file.href, "_blank", "noopener");
    else location.href = file.href;
    clearSel();
  };

  let lastPointer = "mouse";
  files.forEach((file) => {
    file.addEventListener("dragstart", (event) => {
      event.preventDefault();
    });
    file.addEventListener("pointerdown", (event) => {
      lastPointer = event.pointerType;
    });

    let drag: {
      id: number;
      sx: number;
      sy: number;
      x: number;
      y: number;
      kx: "--x" | "--mx";
      ky: "--y" | "--my";
      scale: number;
      moved: boolean;
    } | null = null;

    file.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      const mobile = isMobile();
      const styles = getComputedStyle(file);
      drag = {
        id: event.pointerId,
        sx: event.clientX,
        sy: event.clientY,
        kx: mobile ? "--mx" : "--x",
        ky: mobile ? "--my" : "--y",
        x: parseFloat(styles.getPropertyValue(mobile ? "--mx" : "--x")),
        y: parseFloat(styles.getPropertyValue(mobile ? "--my" : "--y")),
        scale:
          parseFloat(getComputedStyle(origin).getPropertyValue("--s")) || 1,
        moved: false,
      };
    });

    file.addEventListener("pointermove", (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = (event.clientX - drag.sx) / drag.scale;
      const dy = (event.clientY - drag.sy) / drag.scale;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < 4) return;
        drag.moved = true;
        file.setPointerCapture(event.pointerId);
        file.classList.add("is-dragging");
        clearSel();
        file.classList.add("is-selected");
      }
      const hw = stage.clientWidth / drag.scale / 2;
      const nx = clamp(drag.x + dx, -hw + 8, hw - file.offsetWidth - 8);
      const ny = clamp(
        drag.y + dy,
        -origin.offsetTop / drag.scale + 8,
        (stage.clientHeight - origin.offsetTop) / drag.scale -
          file.offsetHeight -
          8,
      );
      file.style.setProperty(drag.kx, `${nx.toFixed(1)}px`);
      file.style.setProperty(drag.ky, `${ny.toFixed(1)}px`);
    });

    const endDrag = () => {
      if (!drag) return;
      if (drag.moved) {
        file.classList.remove("is-dragging");
        file.dataset.dragged = "1";
      }
      drag = null;
    };
    file.addEventListener("pointerup", endDrag);
    file.addEventListener("pointercancel", endDrag);

    file.addEventListener("click", (event) => {
      if (file.dataset.dragged) {
        delete file.dataset.dragged;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.button !== 0
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      if (event.detail === 0) {
        open(file);
        return;
      }
      const was = file.classList.contains("is-selected");
      clearSel();
      file.classList.add("is-selected");
      if (lastPointer !== "mouse" && was) open(file);
    });

    file.addEventListener("dblclick", (event) => {
      event.preventDefault();
      open(file);
    });
  });

  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!(event.target instanceof Element) || !event.target.closest(".file"))
        clearSel();
    },
    { signal },
  );

  const ql = document.createElement("div");
  ql.className = "ql";
  ql.setAttribute("aria-hidden", "true");
  const image = document.createElement("img");
  image.className = "ql__img";
  image.alt = "";
  const head = document.createElement("div");
  head.className = "ql__head";
  const title = document.createElement("span");
  const kind = document.createElement("span");
  head.append(title, kind);
  const line = document.createElement("p");
  line.className = "ql__line";
  const hint = document.createElement("p");
  hint.className = "ql__hint";
  ql.append(image, head, line, hint);
  stage.append(ql);

  let current: HTMLAnchorElement | null = null;
  let showTimer = 0;
  let hideTimer = 0;
  const touchy = matchMedia("(hover: none)").matches;

  const place = (file: HTMLAnchorElement) => {
    const stageRect = stage.getBoundingClientRect();
    const fileRect = file.getBoundingClientRect();
    const icon =
      file.querySelector(".file__icon")?.getBoundingClientRect() ?? fileRect;
    const width = ql.offsetWidth;
    const height = ql.offsetHeight;
    let x = icon.left + icon.width / 2 - width / 2 - stageRect.left;
    let y = icon.top - height - 12 - stageRect.top;
    let below = false;
    if (y < 8) {
      y = fileRect.bottom + 12 - stageRect.top;
      below = true;
    }
    x = clamp(x, 8, stage.clientWidth - width - 8);
    y = clamp(y, 8, stage.clientHeight - height - 8);
    ql.style.left = `${String(x)}px`;
    ql.style.top = `${String(y)}px`;
    ql.style.transformOrigin = `${String(icon.left + icon.width / 2 - stageRect.left - x)}px ${String(below ? 0 : height)}px`;
  };

  const show = (file: HTMLAnchorElement) => {
    clearTimeout(hideTimer);
    if (file.classList.contains("is-dragging")) return;
    if (current !== file) {
      image.src = file.dataset.qlImg || "";
      title.textContent = file.dataset.qlTitle || "";
      kind.textContent = file.dataset.qlKind || "";
      line.textContent = file.dataset.qlLine || "";
      hint.textContent = touchy
        ? "もう一度タップで開く"
        : "ダブルクリックで開く";
      current = file;
    }
    place(file);
    ql.classList.add("is-on");
  };

  const hide = (now = false) => {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(
      () => {
        ql.classList.remove("is-on");
      },
      now ? 0 : 120,
    );
  };

  files.forEach((file) => {
    file.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") {
        clearTimeout(showTimer);
        showTimer = window.setTimeout(() => {
          show(file);
        }, 350);
      }
    });
    file.addEventListener("pointerleave", (event) => {
      if (
        event.pointerType === "mouse" &&
        !file.classList.contains("is-selected")
      )
        hide();
    });
    file.addEventListener("click", () => {
      if (file.classList.contains("is-selected")) show(file);
    });
  });

  document.addEventListener(
    "pointerdown",
    (event) => {
      if (
        !(event.target instanceof Element) ||
        !event.target.closest(".logos .file")
      )
        hide(true);
    },
    { signal },
  );

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") {
        hide(true);
        return;
      }
      if (
        event.key !== " " ||
        (event.target instanceof Element &&
          event.target.closest("input, textarea, button"))
      )
        return;
      const selected =
        files.find((file) => file.classList.contains("is-selected")) ||
        document.activeElement?.closest(".logos .file");
      if (!(selected instanceof HTMLAnchorElement)) return;
      event.preventDefault();
      if (ql.classList.contains("is-on") && current === selected) hide(true);
      else show(selected);
    },
    { signal },
  );
}
