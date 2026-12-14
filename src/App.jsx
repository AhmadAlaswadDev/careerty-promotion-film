import { useEffect, useState } from "react";
import ProjectList from "./components/ProjectList.jsx";
import Editor from "./components/Editor.jsx";
import { registryProjects } from "./registry.js";
import { newProject, uid } from "./seed.js";

const STORAGE_KEY = "careerty-studio-v3";

function readDrafts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (error) {
    /* Private mode: scenarios still work, drafts just do not persist. */
  }
  return [];
}

/**
 * Scenario files are the source of truth. A draft from this browser is used
 * only while it was made from the same revision of its scenario file, so a
 * scenario I rewrite always shows up the way it was written.
 */
function mergeProjects(drafts) {
  const sources = registryProjects();

  const merged = sources.map((source) => {
    const draft = drafts.find((item) => item.id === source.id);
    if (draft && draft.revision === source.revision) {
      return { ...source, ...draft, source: true, revision: source.revision };
    }
    return source;
  });

  const extras = drafts.filter(
    (draft) => !sources.some((source) => source.id === draft.id)
  );

  return [...merged, ...extras];
}

function readRoute() {
  const hash = window.location.hash || "#/";
  const match = hash.match(/^#\/p\/(.+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export default function App() {
  const [projects, setProjects] = useState(() => mergeProjects(readDrafts()));
  const [routeId, setRouteId] = useState(readRoute);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const onHash = () => setRouteId(readRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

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

  const project = routeId
    ? projects.find((item) => item.id === routeId) || null
    : null;

  function updateProject(id, patch) {
    setProjects((list) =>
      list.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function createProject() {
    const entry = newProject();
    setProjects((list) => [...list, entry]);
    window.location.hash = `#/p/${entry.id}`;
  }

  function duplicateProject(id) {
    const source = projects.find((item) => item.id === id);
    if (!source) return;

    const copy = {
      ...source,
      id: uid("project"),
      source: false,
      revision: undefined,
      name: `${source.name} copy`,
      slots: source.slots.map((slot) => ({ ...slot, id: uid("slot") }))
    };

    setProjects((list) => [...list, copy]);
  }

  function deleteProject(id) {
    const target = projects.find((item) => item.id === id);
    if (!target || target.source || projects.length <= 1) return;
    setProjects((list) => list.filter((item) => item.id !== id));
    if (routeId === id) window.location.hash = "#/";
  }

  function revertProject(id) {
    const source = registryProjects().find((item) => item.id === id);
    if (!source) return;
    setProjects((list) =>
      list.map((item) => (item.id === id ? source : item))
    );
  }

  function openProject(id) {
    window.location.hash = `#/p/${id}`;
  }

  function closeProject() {
    window.location.hash = "#/";
  }

  if (!project) {
    return (
      <ProjectList
        projects={projects}
        saved={saved}
        onOpen={openProject}
        onCreate={createProject}
        onDuplicate={duplicateProject}
        onDelete={deleteProject}
        onPreset={(id, preset) => updateProject(id, { preset })}
      />
    );
  }

  return (
    <Editor
      key={project.id}
      project={project}
      saved={saved}
      onUpdate={(patch) => updateProject(project.id, patch)}
      onRevert={() => revertProject(project.id)}
      onBack={closeProject}
    />
  );
}
