# AGENTS.md — making promotions in this repo

This file is for agents working on Careerty Studio. Most promotions are not made
by hand: someone describes a scenario and an agent writes it into this repository.
**A promotion is a file**, and that file is the interface.

Start with [`skills/careerty-promotion/SKILL.md`](skills/careerty-promotion/SKILL.md)
for the task as a skill, [`promotions/schema.json`](promotions/schema.json) for the
contract, and [`docs/INSPIRATION.md`](docs/INSPIRATION.md) for the open-source
conventions this repository follows (Remotion's Agent Skills, Editly, timecut,
AGENTS.md, llms.txt).

## What is here

| Path | What it is |
| --- | --- |
| `promotions/*.promo.json` | promotions, as scenarios — the interface you write |
| `public/media/` | images and clips referenced by scenarios, served at `/media/…` |
| `src/` | the studio app (React): list of promotions, board, inspector, playback |
| `index.html` | the app entry point: the list of promotions |
| `promo/` | the older 16:9 promo film, rendered to MP4 by Actions |
| `tools/check-promotions.mjs` | scenario validator, also run in CI |

The studio runs on Vite + React. Routes are hash based:

- `#/` — the list of promotions
- `#/p/<project id>` — the montage board for one promotion

Project ids for scenario files are `src:<file name without .promo.json>`, so the
promotion in `promotions/mentorship.promo.json` opens at
`#/p/src%3Amentorship` and is listed automatically.

## Create a promotion from a scenario

1. **Write the file** `promotions/<slug>.promo.json` — lowercase, hyphens, no
   spaces. One promotion per file.
2. **Check it** — `node tools/check-promotions.mjs`. It prints a table and exits
   non-zero with a list of problems. CI runs the same check on every push.
3. **Publish the preview** so the finished promotion can be looked at in the app.
4. **Report** the preview path and the file you wrote.

Do not edit `src/` to add a promotion. Edit `src/` only when the studio needs a
new capability (a new scene kind or preset), and then document it here.

## The scenario schema

```json
{
  "name": "Careerty · mentorship",
  "scenario": "What the user asked for, in one or two sentences.",
  "preset": "mentor-warm",
  "slots": [
    {
      "kind": "cover",
      "eyebrow": "Digital mentorship",
      "title": "A mentor who has done the job you want.",
      "body": "Video calls, screen sharing and a structured programme.",
      "motion": "fade",
      "duration": 4.5
    },
    {
      "kind": "cta",
      "eyebrow": "Start free",
      "title": "careerty.net",
      "body": "No credit card.",
      "motion": "wipe",
      "duration": 4
    }
  ]
}
```

| Field | Required | Notes |
| --- | --- | --- |
| `name` | yes | The promotion's name in the list. |
| `scenario` | no | The brief it was written from, kept for the next agent. |
| `preset` | yes | One of the presets below. |
| `slots` | yes | 3–8 scenes; 12 max. |
| `slots[].kind` | yes | One of the scene kinds below. |
| `slots[].eyebrow` | no | ≤ 40 characters, uppercase in the design. |
| `slots[].title` | yes, except `media` | ≤ 90 characters, no trailing full stop unless a sentence. |
| `slots[].body` | no | ≤ 160 characters, one thought. |
| `slots[].media` | `media` scenes | `/media/<file>`, `https://…` or a `data:` URL. |
| `slots[].motion` | yes | How the scene arrives; see below. |
| `slots[].duration` | yes | 1.5–12 seconds; 3.5–5 reads best. |

## Presets

| id | Feel | Use it for |
| --- | --- | --- |
| `careerty-dark` | cinematic night, indigo | the default Careerty product story |
| `careerty-light` | editorial, airy, white | hiring managers, print-adjacent, daytime |
| `shamel-b2b-dark` | dark teal, enterprise | other brands and B2B stories |
| `mentor-warm` | cream, rust, human | mentorship, testimonials, coaching |
| `letter-ink` | paper, serif, blue ink | writing products: cover letters, CVs |

A preset sets `--p-bg`, `--p-ink`, `--p-accent`, `--p-accent-2` and optionally
`--p-font` in `src/app.css`.

## Scene kinds

| kind | Layout | Use it for |
| --- | --- | --- |
| `cover` | title bottom-left | the opening line of the promotion |
| `statement` | large centred sentence | one claim the whole promotion rests on |
| `feature` | labelled block, centred | a product capability, one per scene |
| `quote` | centred, quieter title | a testimonial with attribution in `body` |
| `stat` | one huge number | a figure with its unit of meaning in `body` |
| `media` | image or clip, caption on a scrim | a screenshot or a screen recording |
| `cta` | centred brand line plus a pill | where to go next |

## Motions

`fade`, `slide-up`, `slide-left`, `zoom`, `blur`, `wipe` — the transition the
scene arrives with. Keep variety low: a promo reads as a film when two or three
motions repeat, not six different ones.

## Writing a scenario from a brief

- **Shape**: cover → 2–3 proof scenes → one stat → call to action. Six scenes is
  a comfortable 25–30 seconds.
- **One idea per scene.** If a scene needs "and" twice, it is two scenes.
- **Speak in second person** for the promise, third person for proof.
- **Never invent figures.** If the brief has no number, omit the stat or write a
  neutral line and say in your reply that a figure is still needed.
- **Media scenes need real files.** If no screenshot or recording exists, leave
  `media` empty and say which shot is missing; the scene shows a placeholder.
- **Keep copy short.** Titles are read in under two seconds on a phone.
- **Attach, don't describe.** A screen recording of the CV builder is stronger
  than a scene saying "the CV builder".
- **Second brand?** Use a new preset only if the brief really is a different
  brand; otherwise keep Careerty's own.

## Media

Put files in `public/media/` and reference them as `/media/<file>`. Images are
cropped to fill the frame; videos are muted and looped for the scene's duration.
See `public/media/README.md` for limits.

## Preview and build

```bash
npm install
npm run dev          # http://localhost:5173/ — list of promotions
npm run build        # production build in dist/
npm run preview      # serve the build
```

In the FreeMilk app, publishing the preview link is the same build; the list of
promotions is at the root and a promotion opens at `#/p/<id>`.

## How drafts and scenarios interact

The list is built from the scenario files. Edits made in the studio are kept in
the browser as drafts, tied to the revision of the file they were made from. When
a scenario file changes, its revision changes and the file wins — so rewriting a
scenario is always visible after a reload. "Revert to scenario" in the board drops
the draft for that promotion.

## The promo film

`promo/` is an older, separate 16:9 film rendered by
`.github/workflows/promo-video.yml` to `careerty-promotion.mp4` (voiceover, poster,
SRT). The studio does not render video yet: playback is a computed timeline, so a
future exporter can capture it frame by frame the same way.

## Checklist before reporting

- [ ] `node tools/check-promotions.mjs` passes
- [ ] the promotion appears at `#/` with the right preset
- [ ] every `media` scene has a real file or a stated gap
- [ ] the last scene is a call to action with a destination
- [ ] the preview was published and its path reported
