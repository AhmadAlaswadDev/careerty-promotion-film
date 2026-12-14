---
name: careerty-promotion
description: Create or change a Careerty media promotion from a scenario a user describes — write promotions/<slug>.promo.json, validate it, publish the preview and report the link. Use when asked for a promotion, a promo video, a launch film for a product, a scene list, or a mentorship/cover-letter variant.
---

# Making a Careerty promotion

A promotion is a file, not a clicking session. You write
`promotions/<slug>.promo.json`; the studio lists it and plays it as a continuous
16:9 film.

## Steps

1. Read `AGENTS.md` for the schema and writing rules, and `promotions/schema.json`
   for the contract.
2. Write `promotions/<slug>.promo.json` — lowercase, hyphens.
3. Run `node tools/check-promotions.mjs` (or `npm run check`). It must pass.
4. Publish the preview and report the path: the promotion appears at `#/` and opens
   at `#/p/src%3A<slug>`.
5. Report the file you wrote, the scenes, anything missing (media, figures), and the
   link.

Do not edit `src/` to add a promotion.

## Shape

Cover → two or three proof scenes → one stat → call to action. Six scenes is about
25–30 seconds. One idea per scene; if a title needs "and" twice, split it.

## The file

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
    },
    {
      "kind": "quote",
      "eyebrow": "In their words",
      "title": "“The platform connected me with someone who helped me move into product.”",
      "body": "Aisha Patel · Product Manager",
      "motion": "zoom",
      "duration": 4.5
    },
    {
      "kind": "cta",
      "eyebrow": "Book a session",
      "title": "careerty.net",
      "body": "Mentorship, by the session",
      "motion": "wipe",
      "duration": 4
    }
  ]
}
```

## Choices

- **Preset**: `careerty-dark` for the product, `careerty-light` for hiring-manager
  audiences, `mentor-warm` for mentorship, `letter-ink` for writing products,
  `shamel-b2b-dark` for another brand.
- **Kind**: `cover` opens, `statement` makes the claim, `feature` shows a
  capability, `quote` carries a testimonial, `stat` carries one figure, `media`
  holds a screenshot or a recording, `cta` closes.
- **Motion**: `fade`, `slide-up`, `slide-left`, `zoom`, `blur`, `wipe`. Two or
  three repeated motions read as a film; six different ones read as a slideshow.
- **Media**: put files in `public/media/` and reference `/media/<file>`. If no
  screenshot or recording exists, leave `media` out and say which shot is missing —
  the scene shows a labelled placeholder until it arrives.

## Rules

- Never invent figures. If the brief has no number, omit the stat and say so.
- Titles ≤ 90 characters, body ≤ 160, eyebrow ≤ 40.
- Scenes 1.5–12 seconds; 3.5–5 reads best.
- Keep the last scene a real call to action with a destination.
- Write for a phone screen first: one line that is legible at a glance.

## Done when

- `npm run check` passes
- the promotion is listed at `#/` with the intended preset
- every media scene has a file or a stated gap
- the preview was published and the path reported
