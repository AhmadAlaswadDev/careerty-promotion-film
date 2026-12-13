import { PRESETS } from "../seed.js";

export default function ProjectRail({
  projects,
  activeId,
  presetId,
  onSelect,
  onAdd,
  onRemove,
  onPreset
}) {
  return (
    <aside className="rail">
      <div className="rail__block">
        <div className="rail__head">
          <span className="rail__eyebrow">Projects</span>
          <span className="rail__count">{projects.length}</span>
        </div>

        <ul className="rail__list">
          {projects.map((project) => (
            <li key={project.id} className="rail__item">
              <button
                type="button"
                className={`proj ${project.id === activeId ? "proj--on" : ""}`}
                onClick={() => onSelect(project.id)}
              >
                <span className="proj__swatch" data-preset={project.preset} />
                <span className="proj__meta">
                  <strong>{project.name}</strong>
                  <small>
                    {project.slots.length} slots ·{" "}
                    {PRESETS.find((entry) => entry.id === project.preset)?.name}
                  </small>
                </span>
              </button>
              {projects.length > 1 ? (
                <button
                  type="button"
                  className="proj__remove"
                  aria-label={`Delete ${project.name}`}
                  onClick={() => onRemove(project.id)}
                >
                  ×
                </button>
              ) : null}
            </li>
          ))}
        </ul>

        <button type="button" className="btn btn--ghost rail__add" onClick={onAdd}>
          + New promotion
        </button>
      </div>

      <div className="rail__block">
        <p className="rail__eyebrow">Style</p>
        <div className="presets">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              data-preset={preset.id}
              className={`preset ${preset.id === presetId ? "preset--on" : ""}`}
              onClick={() => onPreset(preset.id)}
              aria-pressed={preset.id === presetId}
            >
              <span className="preset__swatch" />
              <span className="preset__meta">
                <strong>{preset.name}</strong>
                <small>{preset.hint}</small>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="rail__block rail__block--foot">
        <a className="rail__link" href="../promo/">
          Open the promo film
          <span aria-hidden="true">→</span>
        </a>
        <a className="rail__link" href="../index.html">
          View the landing page
          <span aria-hidden="true">→</span>
        </a>
        <p className="rail__note">
          Slots, connectors and presets are saved in this browser.
        </p>
      </div>
    </aside>
  );
}
