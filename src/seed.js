export const PRESETS = [
  { id: "careerty-dark", name: "Careerty Dark", hint: "Cinematic night" },
  { id: "careerty-light", name: "Careerty Light", hint: "Editorial, airy" },
  { id: "shamel-b2b-dark", name: "Shamel B2B Dark", hint: "Enterprise, confident" },
  { id: "mentor-warm", name: "Mentor Warm", hint: "Human, coaching" },
  { id: "letter-ink", name: "Letter Ink", hint: "Written, precise" }
];

export const KINDS = [
  { id: "cover", name: "Cover" },
  { id: "statement", name: "Statement" },
  { id: "feature", name: "Feature" },
  { id: "quote", name: "Quote" },
  { id: "stat", name: "Stat" },
  { id: "media", name: "Media" },
  { id: "cta", name: "Call to action" }
];

export const MOTIONS = ["fade", "slide-up", "slide-left", "zoom", "blur", "wipe"];

let counter = 0;

export function uid(prefix) {
  counter += 1;
  return `${prefix || "slot"}-${Date.now().toString(36)}-${counter}`;
}

const DEFAULTS = {
  cover: { eyebrow: "Careerty", title: "A promotion starts here.", body: "The one line this promotion is about.", motion: "fade", duration: 4.5 },
  statement: { eyebrow: "Why", title: "Say the thing plainly.", body: "A sentence that explains the promise.", motion: "slide-up", duration: 4 },
  feature: { eyebrow: "Feature", title: "What it does", body: "One benefit, written for a person.", motion: "slide-up", duration: 4 },
  quote: { eyebrow: "In their words", title: "“Put the testimonial here.”", body: "Name · Role", motion: "zoom", duration: 4 },
  stat: { eyebrow: "By the numbers", title: "50K+", body: "who it is for", motion: "zoom", duration: 3.5 },
  media: { eyebrow: "Look", title: "Attach an image or a clip.", body: "Use the inspector, or a /media/ URL.", motion: "blur", duration: 4 },
  cta: { eyebrow: "Start free", title: "careerty.net", body: "No credit card.", motion: "wipe", duration: 4 }
};

export function newSlot(kind) {
  const id = kind || "feature";
  return {
    id: uid("slot"),
    kind: id,
    eyebrow: "",
    title: "",
    body: "",
    media: "",
    motion: "fade",
    duration: 4,
    ...(DEFAULTS[id] || {})
  };
}

export function newProject() {
  return {
    id: uid("project"),
    source: false,
    scenario: "",
    name: "Untitled promotion",
    preset: "careerty-dark",
    slots: [newSlot("cover"), newSlot("feature"), newSlot("cta")]
  };
}
