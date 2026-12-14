import { useState } from "react";
import ProjectRail from "./ProjectRail.jsx";
import Board from "./Board.jsx";
import Inspector from "./Inspector.jsx";
import Preview from "./Preview.jsx";
import { MOTIONS, newSlot, uid } from "../seed.js";

export default function Editor({ project, saved, onUpdate, onRevert, onBack }) {
  const [selectedId, setSelectedId] = useState(project.slots[0].id);
  const [previewing, setPreviewing] = useState(false);

  const slot =
    project.slots.find((item) => item.id === selectedId) || project.slots[0];

  function patchSlot(slotId, patch) {
    onUpdate({
      slots: project.slots.map((item) =>
        item.id === slotId ? { ...item, ...patch } : item
      )
    });
  }

  function addSlot(kind) {
    const entry = newSlot(kind);
    onUpdate({ slots: [...project.slots, entry] });
    setSelectedId(entry.id);
  }

  function removeSlot(slotId) {
    if (project.slots.length <= 1) return;
    const index = project.slots.findIndex((item) => item.id === slotId);
    const next = project.slots.filter((item) => item.id !== slotId);
    onUpdate({ slots: next });
    setSelectedId(next[Math.max(0, Math.min(index - 1, next.length - 1))].id);
  }

  function duplicateSlot(slotId) {
    const index = project.slots.findIndex((item) => item.id === slotId);
    if (index < 0) return;
    const copy = { ...project.slots[index], id: uid("slot") };
    const next = [...project.slots];
    next.splice(index + 1, 0, copy);
    onUpdate({ slots: next });
    setSelectedId(copy.id);
  }

  function moveSlot(slotId, direction) {
    const index = project.slots.findIndex((item) => item.id === slotId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= project.slots.length) return;
    const next = [...project.slots];
    [next[index], next[target]] = [next[target], next[index]];
    onUpdate({ slots: next });
  }

  function reorder(from, to) {
    const length = project.slots.length;
    if (from === to || from < 0 || to < 0 || from >= length || to >= length) {
      return;
    }
    const next = [...project.slots];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onUpdate({ slots: next });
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
        <a className="topbar__brand" href="#/">
          <span className="topbar__mark">c</span>
          <span className="topbar__word">
            careerty<em>studio</em>
          </span>
        </a>

        <label className="topbar__name">
          <span className="sr-only">Promotion name</span>
          <input
            value={project.name}
            onChange={(event) => onUpdate({ name: event.target.value })}
            aria-label="Promotion name"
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
            Play film
          </button>
        </div>
      </header>

      <main className="workspace">
        <ProjectRail
          project={project}
          onBack={onBack}
          onRevert={onRevert}
          onPreset={(preset) => onUpdate({ preset })}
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
