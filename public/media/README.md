# Media for promotions

Put images, screenshots and screen recordings in this folder and reference them
from a scenario with a leading slash, for example:

```json
{ "kind": "media", "media": "/media/cv-builder.png", "duration": 4 }
```

- Images: `png`, `jpg`, `webp` — 16:9 or wider keeps the frame clean; 1600 px
  wide is plenty.
- Video: `mp4` (H.264) or `webm`, muted in the player, looped, no audio track.
  Clip a screen recording to the length of the scene (3–8 seconds).
- Keep individual files under ~5 MB, and keep the total folder small — this
  repository is also cloned by the film render job.
- Name files with lowercase letters, digits and hyphens: `cv-builder.mp4`, not
  `CV Builder final FINAL.mov`.

The build copies this folder to `/media/` as it is, so a URL that works in the
studio also works in the preview and the live site.
