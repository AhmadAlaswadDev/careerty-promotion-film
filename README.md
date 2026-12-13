# Careerty — studio, promotion page & film

A workspace for building Careerty media promotions, plus the finished promotion
page and a rendered promo film.

It is a **Vite + React** app. Everything is one project:

| Surface | Where | What it is |
| --- | --- | --- |
| Studio | `/studio/` | montage board for media promotions: slots, motion connectors, style presets, live sequence preview |
| Promotion page | `/` | the finished marketing page, with transitions and a light/dark switch |
| Promo film | `/promo/` | seven-scene, 16:9 film; renders to MP4 with voiceover in Actions |

## Run it locally

```bash
npm install
npm run dev
```

- Studio: http://localhost:5173/studio/
- Promotion page: http://localhost:5173/
- Promo film: http://localhost:5173/promo/

`npm run build` writes the production build to `dist/`; `npm run preview` serves
it. In the FreeMilk app, **Run** publishes the preview link instead, which is the
same build.

## The studio

A promotion is a **project** made of **slots** connected by **motions**.

- **Slots** — cover, statement, feature, quote, stat, media, call to action. Each
  has an eyebrow, a title, a body, a duration and a motion. Upload an image (or
  paste an image/MP4 URL) into a media slot.
- **Connectors** — the line between two slots. Tap it to cycle the motion the next
  slot arrives with: fade, slide-up, slide-left, zoom, blur, wipe.
- **Style presets** — Careerty Light, Careerty Dark, Shamel B2B Dark, Mentor Warm,
  Letter Ink. A preset is a set of tokens (`--p-bg`, `--p-ink`, `--p-accent`,
  `--p-font`), so another style is one block in `studio/src/studio.css`.
- **Play preview** — plays the active project at 16:9 with the chosen motions, a
  progress bar and a fill-screen mode for screen recording. Space pauses, arrows
  step, Esc closes.
- **Projects** — four demo promotions ship seeded: general, mentorship, cover
  letter, and a Shamel B2B style study. Duplicate one or start a new one.
- **Saving** — autosaved in this browser. **Export JSON** writes the active
  project to a file; a project is plain JSON, so it can be rendered anywhere later.

### Where things live

```
studio/src/App.jsx                 project state, add/duplicate/reorder, export
studio/src/seed.js                 presets, slot kinds, motions, demo projects
studio/src/components/Board.jsx     montage strip, add slot, drag to reorder
studio/src/components/Preview.jsx   16:9 player with motion transitions
studio/src/components/Inspector.jsx slot copy, media upload, duration, motion
studio/src/studio.css              editor chrome, preset tokens, slot layouts
```

## The promotion page

Plain HTML/CSS with a self-hosted Inter font: hero with a CSS-drawn CV mock,
animated stats, four features, how it works, a template marquee, reviews, pricing,
articles and a signup. Scroll reveals, hover transitions and a light/dark switch
live in `script.js`.

## The promotion film

`promo/` is a web page whose every frame is computed from a timeline, so it can be
rendered offline without dropped frames. GitHub Actions
(`.github/workflows/promo-video.yml`) generates the voiceover, measures it, builds
the timeline, screenshots every frame at 1920 × 1080 and encodes
`careerty-promotion.mp4` with ffmpeg. The MP4, a poster still and an SRT are
attached to the run as the `careerty-promotion` artifact.

See [`tools/promo-video/README.md`](tools/promo-video/README.md) for the details.

---

Not affiliated with the website's operator; built as a design promotion from the
public marketing copy of careerty.net.
