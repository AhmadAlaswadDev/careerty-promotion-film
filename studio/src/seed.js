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

function slot(kind, fields) {
  return {
    id: uid(kind),
    kind,
    eyebrow: "",
    title: "",
    body: "",
    media: "",
    motion: "fade",
    duration: 4,
    ...fields
  };
}

function defaults(kind) {
  switch (kind) {
    case "cover":
      return { eyebrow: "Careerty", title: "A promotion starts here.", body: "Write the one line this slot is about.", motion: "fade", duration: 4.5 };
    case "statement":
      return { eyebrow: "Why", title: "Say the thing plainly.", body: "A sentence that explains the promise.", motion: "slide-up", duration: 4 };
    case "feature":
      return { eyebrow: "Feature", title: "What it does", body: "One benefit, written for a person.", motion: "slide-up", duration: 4 };
    case "quote":
      return { eyebrow: "In their words", title: "“Put the testimonial here.”", body: "Name · Role", motion: "zoom", duration: 4 };
    case "stat":
      return { eyebrow: "By the numbers", title: "50K+", body: "who it is for", motion: "zoom", duration: 3.5 };
    case "media":
      return { eyebrow: "Look", title: "Drop in an image or a clip.", body: "Upload one in the inspector, or paste a URL.", motion: "blur", duration: 4 };
    case "cta":
      return { eyebrow: "Start free", title: "careerty.net", body: "No credit card.", motion: "wipe", duration: 4 };
    default:
      return {};
  }
}

export function newSlot(kind) {
  return slot(kind || "feature", defaults(kind || "feature"));
}

export function newProject() {
  return {
    id: uid("project"),
    name: "Untitled promotion",
    preset: "careerty-dark",
    slots: [newSlot("cover"), newSlot("feature"), newSlot("cta")]
  };
}

export function seedProjects() {
  return [
    {
      id: uid("project"),
      name: "Careerty · general",
      preset: "careerty-dark",
      slots: [
        slot("cover", {
          eyebrow: "AI-powered career tools",
          title: "Your career, professionally done.",
          body: "CV builder, portfolio hosting and digital mentorship — one platform.",
          motion: "fade",
          duration: 4.5
        }),
        slot("feature", {
          eyebrow: "CV Builder",
          title: "ATS-ready in minutes",
          body: "20+ templates and AI suggestions that rewrite the lines recruiters skip.",
          motion: "slide-up"
        }),
        slot("media", {
          eyebrow: "The product",
          title: "One profile, every application",
          body: "Drop a screenshot or a clip here.",
          motion: "blur"
        }),
        slot("stat", {
          eyebrow: "Already in use",
          title: "50K+",
          body: "professionals building their careers with Careerty",
          motion: "zoom",
          duration: 3.5
        }),
        slot("cta", {
          eyebrow: "Start free",
          title: "careerty.net",
          body: "No credit card · your data stays yours",
          motion: "wipe"
        })
      ]
    },
    {
      id: uid("project"),
      name: "Careerty · mentorship",
      preset: "mentor-warm",
      slots: [
        slot("cover", {
          eyebrow: "Digital mentorship",
          title: "A mentor who has done the job you want.",
          body: "Video calls, screen sharing and a structured programme.",
          motion: "fade",
          duration: 4.5
        }),
        slot("quote", {
          eyebrow: "In their words",
          title: "“The mentorship platform connected me with someone who helped me move from engineering into product.”",
          body: "Aisha Patel · Product Manager",
          motion: "zoom"
        }),
        slot("feature", {
          eyebrow: "1:1 sessions",
          title: "Forty-five minutes that move things",
          body: "Portfolio review, interview prep and follow-up notes.",
          motion: "slide-left"
        }),
        slot("stat", {
          eyebrow: "Mentors",
          title: "500+",
          body: "across product, design and engineering",
          motion: "zoom",
          duration: 3.5
        }),
        slot("cta", {
          eyebrow: "Book a session · $49",
          title: "careerty.net",
          body: "Mentorship, by the session",
          motion: "wipe"
        })
      ]
    },
    {
      id: uid("project"),
      name: "Cover letter · AI",
      preset: "letter-ink",
      slots: [
        slot("cover", {
          eyebrow: "Cover letter builder",
          title: "A letter written for this job.",
          body: "Paste the description. Careerty matches it to your CV.",
          motion: "fade",
          duration: 4.5
        }),
        slot("statement", {
          eyebrow: "The trick",
          title: "Recruiters can tell a template from a letter.",
          body: "So the draft starts from your own history, not a sample.",
          motion: "slide-up"
        }),
        slot("feature", {
          eyebrow: "AI drafts",
          title: "Your voice, none of the filler",
          body: "Every paragraph answers something in the job post.",
          motion: "slide-left"
        }),
        slot("stat", {
          eyebrow: "From post to draft",
          title: "30s",
          body: "then edit what matters",
          motion: "zoom",
          duration: 3.5
        }),
        slot("cta", {
          eyebrow: "Start free",
          title: "careerty.net",
          body: "Cover letter builder, no credit card",
          motion: "wipe"
        })
      ]
    },
    {
      id: uid("project"),
      name: "Shamel · B2B",
      preset: "shamel-b2b-dark",
      slots: [
        slot("cover", {
          eyebrow: "Shamel for business",
          title: "B2B, without the busywork.",
          body: "A style study: enterprise copy in a dark, confident system.",
          motion: "fade",
          duration: 4.5
        }),
        slot("feature", {
          eyebrow: "Operations",
          title: "One place for the work",
          body: "Replace this copy with the real product line.",
          motion: "slide-up"
        }),
        slot("stat", {
          eyebrow: "Coverage",
          title: "24/7",
          body: "a placeholder figure for the B2B story",
          motion: "zoom",
          duration: 3.5
        }),
        slot("cta", {
          eyebrow: "Talk to sales",
          title: "shamel.com",
          body: "Enterprise demo, by appointment",
          motion: "wipe"
        })
      ]
    }
  ];
}
