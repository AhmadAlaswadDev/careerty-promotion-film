import SlotCard from "./SlotCard.jsx";
import { KINDS, PRESETS } from "../seed.js";

export default function Board({
  project,
  selectedId,
  onSelect,
  onAdd,
  onRemove,
  onDuplicate,
  onMove,
  onMotion,
  onReorder
}) {
  const slots = project.slots;
  const preset = PRESETS.find((entry) => entry.id === project.preset);

  function dragStart(event, index) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  }

  function drop(event, index) {
    event.preventDefault();
    const from = Number(event.dataTransfer.getData("text/plain"));
    if (Number.isInteger(from)) onReorder(from, index);
  }

  return (
    <section className="board" aria-label="Montage board">
      <header className="board__head">
        <div className="board__intro">
          <p className="board__eyebrow">Montage board</p>
          <h1 className="board__title">{project.name}</h1>
          <p className="board__meta">
            {slots.length} slots · {preset ? preset.name : "Unknown style"} ·{" "}
            {slots.reduce((total, slot) => total + Number(slot.duration), 0)}s
          </p>
        </div>

        <div className="board__add">
          <select
            className="board__kind"
            defaultValue="feature"
            onChange={(event) => {
              event.currentTarget.dataset.kind = event.target.value;
            }}
            aria-label="Slot type"
          >
            {KINDS.map((kind) => (
              <option key={kind.id} value={kind.id}>
                {kind.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn--primary"
            onClick={(event) => {
              const select = event.currentTarget.parentElement.querySelector(
                ".board__kind"
              );
              onAdd(select ? select.value : "feature");
            }}
          >
            Add slot
          </button>
        </div>
      </header>

      <ol className="strip">
        {slots.map((slot, index) => (
          <li key={slot.id} className="strip__row">
            <SlotCard
              slot={slot}
              preset={project.preset}
              index={index}
              total={slots.length}
              selected={slot.id === selectedId}
              onSelect={onSelect}
              onRemove={onRemove}
              onDuplicate={onDuplicate}
              onMove={onMove}
              onDragStart={(event) => dragStart(event, index)}
              onDrop={(event) => drop(event, index)}
            />

            {index < slots.length - 1 ? (
              <button
                type="button"
                className="connector"
                onClick={() => onMotion(slots[index + 1].id)}
                title="Change how the next slot arrives"
              >
                <span className="connector__rail" aria-hidden="true" />
                <span className="connector__pill">{slots[index + 1].motion}</span>
              </button>
            ) : (
              <span className="connector connector--end">
                <span className="connector__rail" aria-hidden="true" />
                <span className="connector__pill">end</span>
              </span>
            )}
          </li>
        ))}
      </ol>

      <p className="strip__hint">
        Drop a slot on another to reorder. Tap a connector to cycle the motion.
      </p>
    </section>
  );
}
