# What already exists, and what we take from it

Before inventing conventions, here is the open-source and agent-facing work this
project borrows from. Each entry says what we take and what we do not.

## Programmatic video

| Project | What it is | What we take | What we skip |
| --- | --- | --- | --- |
| [Remotion](https://www.remotion.dev/docs/) | videos written as React components, previewed in Remotion Studio and rendered through a render server | scenes as components, a data-driven render, and its **agent workflow** (see below) | the Remotion runtime itself — it needs headless Chrome on every machine that renders; our film renders in CI instead |
| [Motion Canvas](https://motioncanvas.io/docs/) | TypeScript generator animations with an editor and real-time preview, built for vector animation synced to voiceover | the idea of a timeline you can preview in real time, and scenes as ordered time events | canvas-only drawing; our scenes are DOM and CSS, which is cheaper for a studio UI |
| [Editly](https://github.com/mifi/editly) | declarative JSON/JSON5 video: `clips[]` with `duration`, `transition`, layers, Ken Burns and audio ducking | our scenario JSON mirrors its shape: scenes with a duration and a transition into them; `zoomDirection`/`zoomAmount` inform the media pan | ffmpeg-only composition — our picture is HTML, rendered later |
| [timecut](https://github.com/tungs/timecut) / [timesnap](https://github.com/tungs/timesnap) / [timeweb](https://github.com/tungs/timeweb) | record smooth video of an animated web page by overwriting the page clock and screenshotting each virtual frame | exactly our capture model (`tools/promo-video/capture.mjs`): virtual time in, one frame per step, ffmpeg out | their library — a small script is enough here |
| [Theatre.js](https://www.theatrejs.com/) | an animation IDE with a sequencer and keyframes | the mental model of a scene sequencer that a person can still edit | its runtime; a promotion here is copy and timing, not keyframes |
| [Slidev](https://sli.dev/) / [Marp](https://marp.app/) | slides written as files, hot-reloaded, versioned in git | the strongest idea of all: **the source is a file, the app is a viewer** | slide layouts and presenter tooling |

### The lesson that shaped the studio

timecut's documentation is explicit that it can only virtualise JavaScript time:
CSS transitions and animations are **not** overridden, so pages animated purely in
CSS do not render reliably. That is why both the promo film and the studio's
playback compute every value from a time variable in JavaScript:

- `promo/promo.js` — `window.setFilmTime(seconds)`
- `src/components/Preview.jsx` — a single `requestAnimationFrame` loop that paints
  each scene from `time`

A promotion therefore renders the same today and next year, and can be exported
frame by frame instead of screen-recorded.

## Agents

| Project / convention | What it is | What we take |
| --- | --- | --- |
| [Remotion Agent Skills](https://www.remotion.dev/docs/agents/skills) | installable skills (`npx skills@latest add remotion-dev/skills`) that teach a coding agent to build videos; plus a [coding-agent walkthrough](https://www.remotion.dev/docs/agents) | packages of instructions under `skills/`, with front-matter naming and describing each one |
| [AGENTS.md](https://agents.md/) | the file coding agents look for at a repository root | `AGENTS.md` as the entry point for any agent, linking to the details |
| [llms.txt](https://llmstxt.org/) | a short, machine-readable index of a site or repository | `llms.txt` at the root |
| Claude's Agent Skills (`SKILL.md`) | a folder per skill, YAML front-matter (`name`, `description`), instructions, optional assets | `skills/careerty-promotion/` and `skills/careerty-studio/` |
| JSON Schema | a machine-checkable contract for data files | `promotions/schema.json`, alongside the hand-written validator |

## Node boards

| Project | What it is | What we take |
| --- | --- | --- |
| [React Flow](https://reactflow.dev/) | node-and-edge canvases in React | the vocabulary of *slots* and *connectors*; a future free-form board could grow from it |
| [Rete.js](https:// retejs.com) | visual programming graphs | the idea of a typed connection between two nodes, as our connector carries a motion |

The board today is a vertical strip rather than a free graph on purpose: a
promotion is linear, and a strip reads on a phone without panning or zooming. A
graph view can come later for branching stories.

## What we adopt now

- Scenarios as files (`promotions/*.promo.json`) with a schema and a validator.
- `AGENTS.md`, `llms.txt` and `skills/` so an agent can be handed a brief and
  work without someone clicking.
- A computed, deterministic playback engine, so export is possible later.
- An Editly-shaped vocabulary: scenes with `duration`, a transition into each, and
  Ken Burns on media.

## What is deliberately not here yet

- Rendering a studio promotion to MP4 (the film pipeline can be pointed at the
  same timeline once the preview is the source of truth).
- A free-form node graph, multiplayer editing, or a hosted backend; drafts live in
  the browser and in git.
- Audio tracks and voiceover per promotion; the film has its own narration
  pipeline.
