import { useEffect, useMemo, useRef, useState } from "react";
import SlotView from "./SlotView.jsx";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

/**
 * How one scene looks at a moment inside it. This is computed, not animated:
 * the player paints every frame, the same way the promo film renderer does, so a
 * promotion can later be captured frame by frame instead of screen-recorded.
 */
function layerStyle(slot, local) {
  const duration = Math.max(1, Number(slot.duration) || 4);
  const enter = easeOut(clamp(local / 0.9, 0, 1));
  const leave = clamp((duration - local) / 0.55, 0, 1);
  const style = { opacity: Math.min(enter, leave) };

  switch (slot.motion) {
    case "slide-up":
      style.transform = `translateY(${((1 - enter) * 7).toFixed(2)}%)`;
      break;
    case "slide-left":
      style.transform = `translateX(${((1 - enter) * 7).toFixed(2)}%)`;
      break;
    case "zoom":
      style.transform = `scale(${(0.94 + 0.06 * enter).toFixed(4)})`;
      break;
    case "blur":
      style.filter = `blur(${((1 - enter) * 22).toFixed(2)}px)`;
      break;
    case "wipe":
      style.clipPath = `inset(0 0 0 ${((1 - enter) * 100).toFixed(2)}%)`;
      break;
    default:
      style.transform = "none";
  }

  return style;
}

export default function Preview({ project, onClose }) {
  const timeline = useMemo(() => {
    const items = [];
    let cursor = 0;

    project.slots.forEach((slot) => {
      const duration = Math.max(1, Number(slot.duration) || 4);
      items.push({ slot, start: cursor, duration });
      cursor += duration;
    });

    return { items, total: cursor };
  }, [project]);

  const [playing, setPlaying] = useState(true);
  const [loop, setLoop] = useState(true);
  const [full, setFull] = useState(false);
  const [index, setIndex] = useState(0);

  const timeRef = useRef(0);
  const playingRef = useRef(playing);
  const loopRef = useRef(loop);
  const layers = useRef([]);
  const fill = useRef(null);
  const clock = useRef(null);
  const stage = useRef(null);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    loopRef.current = loop;
  }, [loop]);

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
      if (event.code === "Space") {
        event.preventDefault();
        setPlaying((value) => !value);
      }
      if (event.key === "ArrowRight") {
        timeRef.current = Math.min(timeline.total - 0.01, timeRef.current + 2);
      }
      if (event.key === "ArrowLeft") {
        timeRef.current = Math.max(0, timeRef.current - 2);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [timeline.total, onClose]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    function paint() {
      const time = timeRef.current;
      const current = timeline.items.findIndex(
        (item) => time >= item.start && time < item.start + item.duration
      );

      if (stage.current) stage.current.style.setProperty("--t", time.toFixed(2));
      if (fill.current) {
        fill.current.style.width = `${((time / timeline.total) * 100).toFixed(2)}%`;
      }
      if (clock.current) {
        clock.current.textContent = `${time.toFixed(1)}s / ${Math.round(
          timeline.total
        )}s`;
      }

      timeline.items.forEach((item, itemIndex) => {
        const element = layers.current[itemIndex];
        if (!element) return;

        const local = time - item.start;
        const live = local > -0.01 && local < item.duration;
        element.style.display = live ? "block" : "none";
        if (!live) return;

        const progress = clamp(local / item.duration, 0, 1);
        element.style.setProperty("--p", progress.toFixed(4));

        const frame = layerStyle(item.slot, Math.max(0, local));
        element.style.opacity = frame.opacity.toFixed(3);
        element.style.transform = frame.transform || "none";
        element.style.filter = frame.filter || "none";
        element.style.clipPath = frame.clipPath || "none";

        const children = element.querySelectorAll("[data-kid]");
        for (let childIndex = 0; childIndex < children.length; childIndex++) {
          const at = 0.16 + childIndex * 0.12;
          const reveal = easeOut(clamp((local - at) / 0.75, 0, 1));
          children[childIndex].style.opacity = (
            reveal * frame.opacity
          ).toFixed(3);
          children[childIndex].style.transform = `translateY(${(
            (1 - reveal) *
            16
          ).toFixed(2)}px)`;
        }
      });

      setIndex((value) => {
        const next = Math.max(0, current);
        return value === next ? value : next;
      });
    }

    function tick(now) {
      const delta = Math.min(0.06, (now - last) / 1000);
      last = now;

      if (playingRef.current) {
        timeRef.current += delta;

        if (timeRef.current >= timeline.total) {
          if (loopRef.current) {
            timeRef.current = 0;
          } else {
            timeRef.current = timeline.total - 0.01;
            setPlaying(false);
          }
        }
      }

      paint();
      raf = requestAnimationFrame(tick);
    }

    paint();
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [timeline]);

  function seek(time) {
    timeRef.current = clamp(time, 0, timeline.total - 0.01);
  }

  function restart() {
    seek(0);
    setPlaying(true);
  }

  return (
    <div
      className={`preview ${full ? "preview--full" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Promotion playback"
    >
      <header className="preview__bar">
        <span className="preview__name">{project.name}</span>
        <span className="preview__count">
          {index + 1} / {timeline.items.length}
        </span>
        <span className={`preview__status ${playing ? "is-playing" : ""}`}>
          {playing ? "Playing" : "Paused"}
        </span>

        <div className="preview__actions">
          <button type="button" onClick={restart}>
            Restart
          </button>
          <button
            type="button"
            onClick={() => setLoop((value) => !value)}
            aria-pressed={loop}
          >
            {loop ? "Loop on" : "Loop off"}
          </button>
          <button type="button" onClick={() => setFull((value) => !value)}>
            {full ? "Windowed" : "Fill screen"}
          </button>
          <button type="button" onClick={onClose} aria-label="Close playback">
            Close
          </button>
        </div>
      </header>

      <div className="preview__wrap">
        <div
          className="preview__stage"
          ref={stage}
          data-preset={project.preset}
          onClick={() => setPlaying((value) => !value)}
        >
          {timeline.items.map((item, itemIndex) => (
            <div
              key={item.slot.id}
              className="preview__layer"
              ref={(element) => {
                layers.current[itemIndex] = element;
              }}
            >
              <SlotView slot={item.slot} mode="stage" />
            </div>
          ))}
          <span className="preview__vignette" aria-hidden="true" />
          <span className="preview__grain" aria-hidden="true" />
        </div>
      </div>

      <footer className="preview__controls">
        <button
          type="button"
          className="preview__play"
          onClick={() => setPlaying((value) => !value)}
        >
          {playing ? "Pause" : "Play"}
        </button>

        <div className="preview__segs">
          {timeline.items.map((item, itemIndex) => (
            <button
              key={item.slot.id}
              type="button"
              className={`timeline__seg ${itemIndex === index ? "is-on" : ""}`}
              style={{ flexGrow: item.duration }}
              onClick={(event) => {
                event.stopPropagation();
                seek(item.start + 0.02);
                setPlaying(true);
              }}
              aria-label={`Scene ${itemIndex + 1}`}
            />
          ))}
        </div>

        <span className="preview__time" ref={clock}>
          0.0s
        </span>
        <span className="preview__fill" ref={fill} aria-hidden="true" />
      </footer>
    </div>
  );
}
