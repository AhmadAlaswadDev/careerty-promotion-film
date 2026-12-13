import { useEffect, useState } from "react";
import SlotView from "./SlotView.jsx";

export default function Preview({ project, onClose }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [full, setFull] = useState(false);
  const [run, setRun] = useState(0);

  const count = project.slots.length;
  const current = project.slots[index];
  const progress = ((index + 1) / count) * 100;

  useEffect(() => {
    if (!playing) return;

    const timer = setTimeout(() => {
      if (index + 1 >= count) {
        setPlaying(false);
        return;
      }
      setIndex(index + 1);
    }, Math.max(600, Number(current.duration) * 1000));

    return () => clearTimeout(timer);
  }, [index, playing, count, current]);

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
      if (event.key === " ") {
        event.preventDefault();
        setPlaying((value) => !value);
      }
      if (event.key === "ArrowRight") {
        setIndex((value) => Math.min(count - 1, value + 1));
      }
      if (event.key === "ArrowLeft") {
        setIndex((value) => Math.max(0, value - 1));
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, onClose]);

  function restart() {
    setIndex(0);
    setRun((value) => value + 1);
    setPlaying(true);
  }

  return (
    <div
      className={`preview ${full ? "preview--full" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Sequence preview"
    >
      <header className="preview__bar">
        <span className="preview__name">{project.name}</span>
        <span className="preview__count">
          {index + 1} / {count}
        </span>
        <div className="preview__actions">
          <button type="button" onClick={() => setFull((value) => !value)}>
            {full ? "Windowed" : "Fill screen"}
          </button>
          <button type="button" onClick={onClose} aria-label="Close preview">
            Close
          </button>
        </div>
      </header>

      <div className="preview__wrap">
        <div
          className="preview__stage"
          data-preset={project.preset}
          onClick={() => setPlaying((value) => !value)}
        >
          <div
            key={`${current.id}-${run}`}
            className="preview__slot"
            data-motion={current.motion}
          >
            <SlotView slot={current} mode="stage" />
          </div>
        </div>
      </div>

      <footer className="preview__controls">
        <button type="button" onClick={restart}>
          Restart
        </button>
        <button type="button" onClick={() => setPlaying((value) => !value)}>
          {playing ? "Pause" : "Play"}
        </button>

        <div className="preview__track">
          <span className="preview__fill" style={{ width: progress + "%" }} />
        </div>

        <div className="preview__dots">
          {project.slots.map((slot, dotIndex) => (
            <button
              key={slot.id}
              type="button"
              className={dotIndex === index ? "is-on" : ""}
              aria-label={`Slot ${dotIndex + 1}`}
              onClick={() => {
                setIndex(dotIndex);
                setPlaying(true);
              }}
            />
          ))}
        </div>
      </footer>
    </div>
  );
}
