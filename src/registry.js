/**
 * Promotions authored as files.
 *
 * Every `promotions/*.promo.json` file is a scenario: the studio lists it,
 * and edits made in the app are kept as drafts in this browser. When a file
 * changes, its revision changes too, and the new file wins over the draft.
 *
 * This is the interface agents write to — see AGENTS.md.
 */
import { KINDS, MOTIONS, PRESETS } from "./seed.js";

const files = import.meta.glob("../promotions/*.promo.json", { eager: true });

function slugOf(path) {
  return path.split("/").pop().replace(/\.promo\.json$/, "");
}

function hash(text) {
  let value = 5381;
  for (let index = 0; index < text.length; index++) {
    value = ((value << 5) + value + text.charCodeAt(index)) >>> 0;
  }
  return value.toString(36);
}

function fallbackSlots(projectId) {
  return [
    {
      id: `${projectId}:0`,
      kind: "cover",
      eyebrow: "Careerty",
      title: "A promotion starts here.",
      body: "Add a scenario file in promotions/.",
      media: "",
      motion: "fade",
      duration: 4.5
    }
  ];
}

function normalize(raw, slug) {
  const projectId = `src:${slug}`;
  const revision = hash(JSON.stringify(raw));

  const slots = (Array.isArray(raw.slots) ? raw.slots : []).map(
    (slot, index) => ({
      id: `${projectId}:${index}`,
      kind: KINDS.some((entry) => entry.id === slot.kind) ? slot.kind : "feature",
      eyebrow: typeof slot.eyebrow === "string" ? slot.eyebrow : "",
      title: typeof slot.title === "string" ? slot.title : "",
      body: typeof slot.body === "string" ? slot.body : "",
      media: typeof slot.media === "string" ? slot.media : "",
      motion: MOTIONS.includes(slot.motion) ? slot.motion : "fade",
      duration: Math.min(20, Math.max(1.5, Number(slot.duration) || 4))
    })
  );

  return {
    id: projectId,
    source: true,
    slug,
    revision,
    scenario: raw.scenario || raw.name || slug,
    name: raw.name || slug,
    preset: PRESETS.some((entry) => entry.id === raw.preset)
      ? raw.preset
      : "careerty-dark",
    slots: slots.length ? slots : fallbackSlots(projectId)
  };
}

export function registryProjects() {
  return Object.keys(files)
    .sort()
    .map((path) => normalize(files[path].default || files[path], slugOf(path)));
}

export function registryProject(id) {
  return registryProjects().find((project) => project.id === id) || null;
}
