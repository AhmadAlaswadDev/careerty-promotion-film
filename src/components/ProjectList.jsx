import SlotView from "./SlotView.jsx";
import { PRESETS } from "../seed.js";

function seconds(project) {
  return Math.round(
    project.slots.reduce((total, slot) => total + Number(slot.duration || 0), 0)
  );
}

export default function ProjectList({
  projects,
  saved,
  onOpen,
  onCreate,
  onDuplicate,
  onDelete,
  onPreset
}) {
  return (
    <div className="home">
      <header className="home__head">
        <a className="topbar__brand" href="#/">
          <span className="topbar__mark">c</span>
          <span className="topbar__word">
            careerty<em>studio</em>
          </span>
        </a>

        <span className={`topbar__saved ${saved ? "is-on" : ""}`}>
          {saved ? "Saved" : "Autosave"}
        </span>

        <div className="home__actions">
          <a className="btn btn--ghost" href="promo/">
            Promo film
          </a>
          <button className="btn btn--primary" type="button" onClick={onCreate}>
            New promotion
          </button>
        </div>
      </header>

      <main className="home__main">
        <div className="home__intro">
          <p className="home__eyebrow">Promotions</p>
          <h1 className="home__title">
            Media promotions,
            <br />
            built scene by scene.
          </h1>
          <p className="home__sub">
            Open a promotion to arrange its scenes, attach screenshots or
            recordings, and play it back as one continuous film.
          </p>
        </div>

        <ul className="projects">
          {projects.map((project) => (
            <li key={project.id} className="pcard">
              <button
                type="button"
                className="pcard__open"
                onClick={() => onOpen(project.id)}
              >
                <span className="pcard__thumb" data-preset={project.preset}>
                  <SlotView slot={project.slots[0]} mode="board" />
                </span>
                <span className="pcard__body">
                  <span className="pcard__name">{project.name}</span>
                  <span className="pcard__meta">
                    {PRESETS.find((entry) => entry.id === project.preset)?.name}{" "}
                    · {project.slots.length} scenes · {seconds(project)}s
                  </span>
                  {project.source ? (
                    <span className="pcard__source">
                      scenario · promotions/{project.slug}.promo.json
                    </span>
                  ) : null}
                </span>
              </button>

              <div className="pcard__tools">
                <select
                  value={project.preset}
                  onChange={(event) => onPreset(project.id, event.target.value)}
                  aria-label={`Style for ${project.name}`}
                >
                  {PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.name}
                    </option>
                  ))}
                </select>
                <button type="button" onClick={() => onDuplicate(project.id)}>
                  Duplicate
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(project.id)}
                  disabled={project.source || projects.length <= 1}
                  title={
                    project.source
                      ? "Scenario promotions are versioned as files; edit the file instead."
                      : "Delete this promotion"
                  }
                >
                  Delete
                </button>
              </div>
            </li>
          ))}

          <li className="pcard pcard--new">
            <button type="button" className="pcard__new" onClick={onCreate}>
              <span className="pcard__plus" aria-hidden="true">
                +
              </span>
              <span>New promotion</span>
            </button>
          </li>
        </ul>

        <p className="home__foot">
          Promotions that start life as scenarios live in{" "}
          <code>promotions/</code>; edits here stay in this browser until the next
          scenario revision.
        </p>
      </main>
    </div>
  );
}
