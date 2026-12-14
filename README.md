# Careerty Studio

A workspace for Careerty media promotions. A promotion is a scenario file — an
ordered list of scenes, each with a duration and a motion — which the studio lists,
plays back as one continuous 16:9 film, and keeps in git.

Built with Vite + React.

| Surface | Where | What it is |
| --- | --- | --- |
| Promotions | `/` | the entry point: every promotion as a card, with its style and length |
| Board | `#/p/<id>` | scenes as slots, connectors for the motion between them, an inspector |
| Playback | in the board | a computed timeline: Ken Burns on media, drifting gradients, crossfades, a scrubbable strip |
| Promo film | `/promo/` | the older seven-scene film, rendered to MP4 with voiceover by Actions |

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173/
npm run check    # validate promotions/*.promo.json
npm run build    # production build in dist/
```

In the FreeMilk app, **Run** publishes the same build as the preview link.

## Promotions are files

`promotions/*.promo.json` is the source of truth. Each file becomes a promotion in
the list, named after the file (`mentorship.promo.json` → `Careerty · mentorship`),
at `#/p/src%3Amentorship`.

```json
{
  "name": "Careerty · mentorship",
  "scenario": "Mentorship promotion: 1-on-1 sessions with people who hold the job.",
  "preset": "mentor-warm",
  "slots": [
    {
      "kind": "cover",
      "eyebrow": "Digital mentorship",
      "title": "A mentor who has done the job you want.",
      "body": "Video calls, screen sharing and a structured programme.",
      "motion": "fade",
      "duration": 4.5
    }
  ]
}
```

- **Scenes** — cover, statement, feature, quote, stat, media, call to action.
- **Motions** — fade, slide-up, slide-left, zoom, blur, wipe.
- **Styles** — Careerty Dark, Careerty Light, Shamel B2B Dark, Mentor Warm,
  Letter Ink.
- **Media** — put images and clips in `public/media/` and reference
  `/media/<file>`; the scene pans them slowly instead of sitting still.
- **Validation** — `npm run check`, also run in CI
  (`.github/workflows/promotions.yml`).
- **Schema** — [`promotions/schema.json`](promotions/schema.json).

Edits made in the studio are drafts in that browser, tied to the revision of the
scenario file they were made from. Rewrite the file and the file wins; "Revert to
scenario" drops the draft.

## For agents

Most promotions are not made by hand: a brief is described, an agent writes the
scenario. The interface is built for that.

- [`AGENTS.md`](AGENTS.md) — how to write a promotion, schema, rules, checklist
- [`skills/careerty-promotion/SKILL.md`](skills/careerty-promotion/SKILL.md) —
  the task packaged as a skill
- [`skills/careerty-studio/SKILL.md`](skills/careerty-studio/SKILL.md) — changing
  the studio itself
- [`llms.txt`](llms.txt) — a short index for a model that lands here
- [`docs/INSPIRATION.md`](docs/INSPIRATION.md) — the open-source work behind the
  design: Remotion and its Agent Skills, Motion Canvas, Editly, timecut, Theatre.js,
  React Flow, AGENTS.md and llms.txt

## Why playback is computed

Every value in the player is a function of one time variable, never a CSS animation
on its own clock. timecut's documentation is the reason: a page animated purely in
CSS cannot be captured deterministically, because only JavaScript time can be
virtualised. Computing the frame means a promotion can later be exported frame by
frame — the same way `promo/` is rendered — instead of screen-recorded.

## The promo film

`promo/` is a separate, older 16:9 film whose frames are computed from a timeline.
`.github/workflows/promo-video.yml` generates a voiceover with TTS, measures it,
builds the timeline, screenshots every frame at 1920 × 1080 with Playwright and
encodes `careerty-promotion.mp4` with ffmpeg; the MP4, a poster still and an SRT
are attached to the run as the `careerty-promotion` artifact. Details in
[`tools/promo-video/README.md`](tools/promo-video/README.md).

---

Not affiliated with the website's operator; built as a design promotion from the
public marketing copy of careerty.net.
