# Careerty — promotion site & film

A professional promotion for [careerty.net](https://www.careerty.net): an AI CV
builder, portfolio hosting and digital mentorship platform.

There are two pieces here:

1. **The promotion page** at the root — a marketing landing page built from plain
   HTML, CSS and a little JavaScript, with scroll reveals, hover transitions and a
   light/dark switch.
2. **The promotion film** in [`promo/`](promo) — a seven-scene, 16:9 motion piece
   that is rendered to MP4 with a generated voiceover by
   [GitHub Actions](.github/workflows/promo-video.yml).

## The promotion page

| File | Contents |
| --- | --- |
| `index.html` | hero, product mock, stats, four features, how it works, templates, reviews, pricing, insights, signup |
| `styles.css` | design tokens, layout, all transitions |
| `script.js` | theme switch, scroll progress, reveals, counters, menu, signup |
| `assets/fonts/` | self-hosted Inter variable font, shared by the page and the film |

Open `index.html` to view it. Sections are anchors: `#features`, `#how`,
`#templates`, `#reviews`, `#pricing`, `#start`.

## The promotion film

The film is not a video file in this repository — it is a web page whose every
frame is computed from a timeline, so it can be rendered offline with no dropped
frames and no dependence on machine speed.

```
promo/index.html      seven scenes
promo/promo.css       film styling (dark, cinematic, 1920 × 1080)
promo/promo.js        the timeline engine — window.setFilmTime(seconds)
```

Open `promo/index.html` directly in a browser and it plays as a looping preview.

### Rendering the MP4

The workflow runs on every push touching `promo/**` or `tools/promo-video/**`, and
can be started by hand from the Actions tab.

1. `build-audio.mjs` synthesises each narration line, measures it, writes
   `out/timeline.json`, generates a soft music bed and mixes the soundtrack.
2. `capture.mjs` serves the repo on localhost, opens the film, and takes one
   screenshot per frame (30 fps, 1920 × 1080) through `window.setFilmTime()`.
3. ffmpeg encodes the frames and the audio into H.264 + AAC.

The finished files are attached to the run as the `careerty-promotion` artifact:

- `careerty-promotion.mp4` — 1920 × 1080, 30 fps, about 42 seconds
- `careerty-promotion-poster.jpg` — still from the CV builder scene
- `careerty-promotion.srt` — narration captions

Download them from **Actions → Render promotion film → latest run → Artifacts**.

### Voiceover

Narration is generated inside the runner: edge-tts first, Piper as an offline
fallback, espeak-ng as a last resort. If no engine is available the film still
renders, silent. The script, voice and pacing live in
[`tools/promo-video/narration.json`](tools/promo-video/narration.json); scene
length is derived from each spoken line, so changing the wording re-times the film.

## Design notes

The palette is deliberately restrained: near-black ink, indigo-to-violet for action,
and pastel accents only on the four feature icons. Inter is used throughout, at
tight tracking and heavy weights for headlines. Every piece of motion is a
transition — nothing loops on its own clock except the template marquee.

---

Not affiliated with the website's operator; built as a design promotion from the
public marketing copy of careerty.net.
