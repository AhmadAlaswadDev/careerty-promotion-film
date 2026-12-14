---
name: careerty-studio
description: Work on the Careerty Studio app itself — the Vite + React montage workspace in src/ — its scenario registry, board, inspector, style presets and computed playback. Use when asked to change how promos are arranged, add a scene type or style, fix the player, or extend the studio's data model.
---

# Working on the studio

## Layout

```
index.html                    app entry (hash routes)
src/main.jsx                  React root
src/App.jsx                   routes, draft/scenario merge, persistence
src/registry.js               reads promotions/*.promo.json into projects
src/seed.js                   presets, kinds, motions, factories
src/app.css                   editor chrome, preset tokens, scene layouts
src/components/ProjectList.jsx the list at #/
src/components/Editor.jsx      one promotion: state for its scenes
src/components/Board.jsx       the strip, add scene, drag reorder
src/components/SlotCard.jsx    scene card in the strip
src/components/SlotView.jsx    how a scene renders (shared with playback)
src/components/Inspector.jsx   copy, media upload, duration, motion
src/components/Preview.jsx     the computed 16:9 player
promo/                        the older film, rendered to MP4 in Actions
```

## Rules of this codebase

1. **Scenarios are files.** Never store promotion content in `src/`; read it from
   `promotions/`. Add capability here, content there.
2. **Playback is computed, never CSS-animated.** `Preview.jsx` paints from a single
   `time` value each frame. CSS may derive values from `--p` and `--t`, but nothing
   may animate on its own clock — that is what makes a frame-by-frame export
   possible (see `docs/INSPIRATION.md`).
3. **Presets are tokens.** A style is a block of `--p-bg`, `--p-ink`, `--p-muted`,
   `--p-line`, `--p-accent`, `--p-accent-2` and optionally `--p-font` in
   `src/app.css`. Nothing else.
4. **Scene kinds keep their meaning.** A new kind needs a layout in `SlotView` +
   `slot[data-kind=…]` CSS, an entry in `seed.js`, a default, and docs in
   `AGENTS.md` and the schema.
5. **Drafts belong to a revision.** `registry.js` stamps each scenario with a hash;
   a browser draft applies only while its revision matches. Keep that rule when
   changing `App.jsx`.
6. **Two line lengths.** Titles ≤ 90 characters, body ≤ 160: the 16:9 frame has to
   stay legible when the stage is a phone-width card in the board.

## Adding a preset

1. `PRESETS` in `src/seed.js` — id, name, hint.
2. A token block in `src/app.css` — `[data-preset="…"]`.
3. `schema.json` enum, `AGENTS.md` table.
4. `npm run check` and a screenshot of a promotion using it.

## Adding a motion

1. `MOTIONS` in `src/seed.js`.
2. A case in `layerStyle()` in `src/components/Preview.jsx` that maps progress to
   `opacity`, `transform`, `filter` or `clipPath`.
3. `schema.json` enum and the AGENTS.md list.

## Verify

- `npm run check` — scenario validation
- `npm run dev`, open `#/` and a promotion, play it, scrub the segments, switch
  presets, add a scene of each kind, attach media, reload to confirm drafts
- `npm run build` — the same build that runs in the preview
