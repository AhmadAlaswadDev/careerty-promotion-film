import SlotView from "./SlotView.jsx";

export default function SlotCard({
  slot,
  preset,
  index,
  total,
  selected,
  onSelect,
  onRemove,
  onDuplicate,
  onMove,
  onDragStart,
  onDrop
}) {
  return (
    <article
      className={`card ${selected ? "card--on" : ""}`}
      draggable
      onDragStart={onDragStart}
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
      onClick={() => onSelect(slot.id)}
    >
      <div className="card__head">
        <span className="card__index">{String(index + 1).padStart(2, "0")}</span>
        <span className="card__kind">{slot.kind}</span>
        <span className="card__duration">{slot.duration}s</span>
      </div>

      <div className="card__thumb" data-preset={preset}>
        <SlotView slot={slot} mode="board" />
      </div>

      <div className="card__tools">
        <button
          type="button"
          aria-label="Move slot up"
          disabled={index === 0}
          onClick={(event) => {
            event.stopPropagation();
            onMove(slot.id, -1);
          }}
        >
          ↑
        </button>
        <button
          type="button"
          aria-label="Move slot down"
          disabled={index === total - 1}
          onClick={(event) => {
            event.stopPropagation();
            onMove(slot.id, 1);
          }}
        >
          ↓
        </button>
        <button
          type="button"
          aria-label="Duplicate slot"
          onClick={(event) => {
            event.stopPropagation();
            onDuplicate(slot.id);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="8.5" y="8.5" width="11" height="11" rx="2.4" />
            <path d="M15.5 5.5H6a1.5 1.5 0 0 0-1.5 1.5v9.5" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Delete slot"
          className="card__danger"
          onClick={(event) => {
            event.stopPropagation();
            onRemove(slot.id);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 7h14M9.5 7V4.8h5V7M7 7l.8 12.2h8.4L17 7" />
            <path d="M10.4 10.6v5.6M13.6 10.6v5.6" />
          </svg>
        </button>
      </div>
    </article>
  );
}
