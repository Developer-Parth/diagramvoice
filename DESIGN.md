# DiagramVoice — design notes

Written before any UI code. This page is the rule for the build. If a screen does not match it, the screen is wrong.

## What this is

A browser tool for a blind or low-vision student in class 9-12. They open a STEM diagram (a circuit, a ray diagram, a cell, a distance-time graph) and move through it with the arrow keys. Each part of the diagram speaks: what it is, where it sits, what it does. Nothing depends on seeing the screen.

The visual layer exists for two reasons: sighted classmates working next to them, and the eight-minute demo. It has to be the same object the audio is describing, not a poster about it.

## Colour

Six values, each with one job.

| Hex | Name | Job |
| --- | --- | --- |
| `#0C1210` | ink | page background, the field the diagram sits on |
| `#141C18` | surface | panels and the top bar, one step lighter than ink |
| `#26332C` | rule | 1px borders, separators, diagram grid |
| `#E7EEE9` | text | headings, spoken text, the diagram's own strokes |
| `#8FA396` | dim | secondary labels, key hints, unfocused parts |
| `#E0A33E` | signal | exactly one thing at a time: the focused element, the audio level bar, the caret |

Signal is the only saturated colour in the product. It marks where you are. It is never decoration. No second accent, no hue shift between screens.

## Type

Two faces from one family, so nothing fights.

- **IBM Plex Sans**: headings, the spoken description, buttons. Carries the reading. Weights 400 and 600 only.
- **IBM Plex Mono**: element labels, key hints, timings, diagram annotations. Carries the technical layer and keeps numbers lined up.

Fallbacks `system-ui, "Segoe UI"` and `Consolas, monospace`. Sizes 13 / 15 / 17 / 24 / 34. Line height 1.5 for prose, 1.35 for labels. No letter-spaced all-caps eyebrows.

## First screen at 1440

- Top bar, 56px, surface, one hairline under it. Left: the name in Plex Sans 17/600. Right: speed control as three small text buttons (0.75x, 1x, 1.5x) and a "?" that opens the key list.
- Body, three columns, no cards.
  - Left, 264px: the diagram list. Six rows separated by hairlines, each with a mono number 1-6, the name, and one line on what it teaches. The selected row is marked by a 2px signal bar on its left edge, not a pill.
  - Centre: the stage. The diagram is line work on ink in text and dim, with the focused part stroked in signal at 2px. Each part carries its name in mono right beside it, in signal when it is focused. Under the stage one row of key hints in mono: arrows move, space speaks, H help.
  - Right, 336px: the listening panel. Top block is the live description in Plex Sans 17, plain paragraph, no quote marks. Below it a mono list of the part's values. At the bottom a 3px audio level bar in signal.
- First paint shows a loaded diagram with part one already focused and its description on screen. No empty state, no onboarding modal.

## First screen at 390

One column. Top bar 52px. Stage at 4:3 under it, full width. The diagram list becomes a horizontal strip of six tabs with number and name, signal underline on the active one. The listening panel sits below the stage: description, then values, then the key hints collapsed to one line, "Keyboard needed to explore." Every tap target is at least 44px.

## One line to remember

Every part of a diagram says what it is and why it is there, so the drawing stops being a picture and becomes a sentence.

## Slop this build avoids

- No violet, indigo or purple anywhere. No purple-pink gradient. No gradient-clipped headline.
- No blurred orbs, aurora glows or coloured shadows behind panels. Depth is one surface step and one hairline.
- No Inter, Roboto, Space Grotesk, Geist or Instrument Serif. No tracked-out all-caps eyebrow over a headline.
- No centred hero followed by three icon cards. The product is on screen at first paint.
- No emoji standing in for icons. No pill buttons with 40px radius. Not everything rounded to 2xl.
- No animated gradient text, no logo marquee, no trusted-by strip.
- Copy is written, not generated: no seamlessly, empower, unlock, supercharge.

## Screens to build

1. Explore: the three-column view above. The whole product lives here.
2. Help: a sheet over the stage, listing the keys and how descriptions are produced.
3. Ask: one field under the listening panel. Type a question about the current diagram, hear the answer. This is the AI surface. It answers from the diagram's own structure and says plainly when it is unsure.

## Rules for the build

- Keyboard first. Every action reachable without a mouse. Focus ring is signal, 2px, 2px offset.
- Speech is the primary output. Anything shown as text is also spoken.
- No comments in the source. Names carry the meaning.
- Fictional data only.
