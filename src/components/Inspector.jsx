import { KINDS, MOTIONS } from "../seed.js";

export default function Inspector({ slot, onPatch, onRemove, onDuplicate }) {
  function field(event) {
    onPatch({ [event.target.name]: event.target.value });
  }

  function upload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    if (file.size > 700 * 1024) {
      window.alert(
        "Keep uploads under 700 KB so the promotion still fits in browser storage. For bigger media, paste a URL."
      );
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => onPatch({ media: String(reader.result) });
    reader.readAsDataURL(file);
  }

  return (
    <aside className="inspector" aria-label="Slot inspector">
      <header className="inspector__head">
        <h2>Slot</h2>
        <span className="inspector__badge">{slot.kind}</span>
      </header>

      <label className="field">
        <span>Type</span>
        <select name="kind" value={slot.kind} onChange={field}>
          {KINDS.map((kind) => (
            <option key={kind.id} value={kind.id}>
              {kind.name}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Eyebrow</span>
        <input name="eyebrow" value={slot.eyebrow} onChange={field} />
      </label>

      <label className="field">
        <span>Title</span>
        <textarea name="title" rows="2" value={slot.title} onChange={field} />
      </label>

      <label className="field">
        <span>Body</span>
        <textarea name="body" rows="3" value={slot.body} onChange={field} />
      </label>

      <label className="field">
        <span>Media URL</span>
        <input
          name="media"
          value={slot.media}
          onChange={field}
          placeholder="https://… (image or mp4)"
        />
      </label>

      <label className="field">
        <span>Upload media</span>
        <input
          type="file"
          accept="image/*,video/mp4,video/webm"
          onChange={upload}
        />
      </label>

      <label className="field">
        <span>Motion into this slot</span>
        <select name="motion" value={slot.motion} onChange={field}>
          {MOTIONS.map((motion) => (
            <option key={motion} value={motion}>
              {motion}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Duration · {slot.duration}s</span>
        <input
          name="duration"
          type="range"
          min="1.5"
          max="10"
          step="0.5"
          value={slot.duration}
          onChange={(event) =>
            onPatch({ duration: Number(event.target.value) })
          }
        />
      </label>

      <div className="inspector__tools">
        <button type="button" className="btn btn--ghost" onClick={onDuplicate}>
          Duplicate
        </button>
        <button type="button" className="btn btn--danger" onClick={onRemove}>
          Delete slot
        </button>
      </div>
    </aside>
  );
}
