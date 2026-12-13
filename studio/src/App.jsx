import { useEffect, useState } from "react";
import ProjectRail from "./components/ProjectRail.jsx";
import Board from "./components/Board.jsx";
import Inspector from "./components/Inspector.jsx";
import Preview from "./components/Preview.jsx";
import { MOTIONS, seedProjects, newProject, newSlot, uid } from "./seed.js";

const STORAGE_KEY = "careerty-studio-v1";

function loadProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length && parsed[0].slots) return parsed;
    }
  } catch (error) {
    /* Private mode or a stale project: fall back to the demo promotions. */
  }
  return seedProjects();
}

export default function App() {
  const [projects, setProjects] = useState(loadProjects);
  const [activeId, setActiveId] = useState(() => projects[0].id);
  const [selectedId, setSelectedId] = useState(() => projects[0].slots[0].id);
  const [previewing, setPreviewing] = useState(false);
  const [saved, setSaved] = useState(false);

  const project = projects.find((item) => item.id === activeId) || projects[0];
  const slot = project.slots.find((item) => item.id === selectedId) || project.slots[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
      setSaved(true);
      const timer = setTimeout(() => setSaved(false), 1400);
      return () => clearTimeout(timer);
    } catch (error) {
      setSaved(false);
    }
  }, [projects]);

  function patchProject(id, patch) {
    setProjects((list) =>
      list.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function patchSlot(slotId, patch) {
    setProjects((list) =>
      list.map((item) =>
        item.id !== activeId
          ? item
          : {
              ...item,
              slots: item.slots.map((entry) =>
                entry.id === slotId ? { ...entry, ...patch } : entry
              )
            }
      )
    );
  }

  function selectProject(id) {
    const next = projects.find((item) => item.id === id);
    if (!next) return;
    setActiveId(id);
    setSelectedId(next.slots[0].id);
  }

  function addProject() {
    const entry = newProject();
    setProjects((list) => [...list, entry]);
    setActiveId(entry.id);
    setSelectedId(entry.slots[0].id);
  }

  function removeProject(id) {
    if (projects.length <= 1) return;
    const next = projects.filter((item) => item.id !== id);
    setProjects(next);
    if (id === activeId) {
      setActiveId(next[0].id);
      setSelectedId(next[0].slots[0].id);
    }
  }

  function addSlot(kind) {
    const entry = newSlot(kind);
    setProjects((list) =>
      list.map((item) =>
        item.id !== activeId ? item : { ...item, slots: [...item.slots, entry] }
      )
    );
    setSelectedId(entry.id);
  }

  function removeSlot(slotId) {
    if (project.slots.length <= 1) return;
    const index = project.slots.findIndex((item) => item.id === slotId);
    const next = project.slots.filter((item) => item.id !== slotId);
    setProjects((list) =>
      list.map((item) => (item.id !== activeId ? item : { ...item, slots: next }))
    );
    setSelectedId(next[Math.max(0, Math.min(index - 1, next.length - 1))].id);
  }

  function duplicateSlot(slotId) {
    const index = project.slots.findIndex((item) => item.id === slotId);
    if (index < 0) return;
    const copy = { ...project.slots[index], id: uid("slot") };
    const next = [...project.slots];
    next.splice(index + 1, 0, copy);
    setProjects((list) =>
      list.map((item) => (item.id !== activeId ? item : { ...item, slots: next }))
    );
    setSelectedId(copy.id);
  }

  function moveSlot(slotId, direction) {
    const index = project.slots.findIndex((item) => item.id === slotId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= project.slots.length) return;
    const next = [...project.slots];
    [next[index], next[target]] = [next[target], next[index]];
    setProjects((list) =>
      list.map((item) => (item.id !== activeId ? item : { ...item, slots: next }))
    );
  }

  function reorder(from, to) {
    const length = project.slots.length;
    if (from === to || from < 0 || to < 0 || from >= length || to >= length) return;
    const next = [...project.slots];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setProjects((list) =>
      list.map((item) => (item.id !== activeId ? item : { ...item, slots: next }))
    );
  }

  function cycleMotion(slotId) {
    const target = project.slots.find((item) => item.id === slotId);
    if (!target) return;
    const index = MOTIONS.indexOf(target.motion);
    patchSlot(slotId, { motion: MOTIONS[(index + 1) % MOTIONS.length] });
  }

  function exportProject() {
    const blob = new Blob([JSON.stringify(project, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download =
      project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="topbar__brand" href="../index.html">
          <span className="topbar__mark">c</span>
          <span className="topbar__word">careerty<em>studio</em></span>
        </a>

        <label className="topbar__name">
          <span className="sr-only">Project name</span>
          <input
            value={project.name}
            onChange={(event) =>
              patchProject(project.id, { name: event.target.value })
            }
            aria-label="Project name"
          />
        </label>

        <span className={`topbar__saved ${saved ? "is-on" : ""}`}>
          {saved ? "Saved" : "Autosave"}
        </span>

        <div className="topbar__actions">
          <button className="btn btn--ghost" type="button" onClick={exportProject}>
            Export JSON
          </button>
          <button
            className="btn btn--primary"
            type="button"
            onClick={() => setPreviewing(true)}
          >
            Play preview
          </button>
        </div>
      </header>

      <main className="workspace">
        <ProjectRail
          projects={projects}
          activeId={project.id}
          presetId={project.preset}
          onSelect={selectProject}
          onAdd={addProject}
          onRemove={removeProject}
          onPreset={(preset) => patchProject(project.id, { preset })}
        />

        <Board
          project={project}
          selectedId={slot.id}
          onSelect={setSelectedId}
          onAdd={addSlot}
          onRemove={removeSlot}
          onDuplicate={duplicateSlot}
          onMove={moveSlot}
          onMotion={cycleMotion}
          onReorder={reorder}
        />

        <Inspector
          slot={slot}
          onPatch={(patch) => patchSlot(slot.id, patch)}
          onRemove={() => removeSlot(slot.id)}
          onDuplicate={() => duplicateSlot(slot.id)}
        />
      </main>

      {previewing ? (
        <Preview project={project} onClose={() => setPreviewing(false)} />
      ) : null}
    </div>
  );
}
