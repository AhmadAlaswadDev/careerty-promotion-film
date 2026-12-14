import { PRESETS } from "../seed.js";

export default function ProjectRail({ project, onBack, onPreset, onRevert }) {
  const total = Math.round(
    project.slots.reduce((sum, slot) => sum + Number(slot.duration || 0), 0)
  );

  return (
    <aside className="rail">
      <div className="rail__block">
        <button type="button" className="rail__back" onClick={onBack}>
          <span aria-hidden="true">←</span> All promotions
        </button>

        <div className="rail__project">
          <p className="rail__eyebrow">Promotion</p>
          <h1 className="rail__title">{project.name}</h1>
          <p className="rail__sub">
            {project.slots.length} scenes · {total}s
          </p>
          {project.source ? (
            <p className="rail__scenario">promotions/{project.slug}.promo.json</p>
          ) : null}
        </div>

        {project.source ? (
          <button type="button" className="rail__reset" onClick={onRevert}>
            Revert to scenario
          </button>
        ) : null}
      </div>

      <div className="rail__block">
        <p className="rail__eyebrow">Style</p>
        <div className="presets">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              data-preset={preset.id}
              className={`preset ${preset.id === project.preset ? "preset--on" : ""}`}
              onClick={() => onPreset(preset.id)}
              aria-pressed={preset.id === project.preset}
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
        <a className="rail__link" href="promo/">
          Open the promo film
          <span aria-hidden="true">→</span>
        </a>
        <p className="rail__note">
          Autosaved in this browser. Scenarios live in <code>promotions/</code>.
        </p>
      </div>
    </aside>
  );
}
