# What was used to build this

Written for the HAILM Hackathon disclosure requirement. Everything below is factual, including the parts that are less flattering.

## Written with an AI assistant

- **Diagram descriptions and facts.** For each of the thirteen diagrams, the per-part descriptions, the "What it does" lines, the recorded facts and the vocabulary lists were drafted with an AI assistant, using the NCERT Class 9 and 10 Science chapters as the source. They were then read back against the textbook and corrected where they disagreed. Where the content pack flags a trap, the app follows the textbook: the Punnett square is the F2 cross of two heterozygous tall plants and never the F1, the graph is named both distance-time and position-time because newer NCERT editions renamed it, and the eye narration says "a little over two centimetres" rather than rounding.
- **Code.** The HTML, CSS and JavaScript were written with an AI assistant driving the editor. The author set the product decisions, reviewed every screen in the browser, and rejected and reworked several passes: the first build was thrown out for looking generic, the diagram fit and the label placement were redone after seeing the rendered page rather than the code.
- **This document and the README.** Drafted with the same assistant.

## Not generated

- **The drawing geometry.** Every SVG path, line and label position for all thirteen diagrams was authored for this project. Nothing is traced from a stock image.
- **The concept, the goal link, the design decisions, the keyboard model, the practice check, the connections between diagrams, the printable export and the demo script** are this project's own.
- **No template.** The page is not built from a starter, theme or UI kit.

## Third-party assets

- **IBM Plex Sans** and **IBM Plex Mono**, served by Google Fonts, under the SIL Open Font License 1.1. If the page is opened with no network, both fall back to the system sans and mono fonts.
- **Web Speech API** for speech, using the voices already installed on the device. No speech service, no audio files.
- **NCERT Class 9 and 10 Science textbooks** as the syllabus source and the accuracy check. No NCERT text or figure is reproduced; the descriptions are written in this project's own words.
- **No stock photography, no icon set, no illustration library, no data set.**

## Frameworks and services

- No framework, no build step, no package dependencies. Three plain script files and one stylesheet.
- Hosted on Vercel's free tier; source on GitHub. Neither costs money and neither is required to run the page, which works from a folder on a laptop.

## Data

- All student data stays in the browser. A practice score is kept in `localStorage` under `dv-exam-<diagram>`, on that device only. Nothing is sent anywhere, there is no account, and there is no analytics.
- The optional model key, if a teacher adds one, is stored in that browser only. With no key the question panel answers from the diagram's own recorded facts.

## The example diagram in the repo

`examples/kirchhoff-circuit.svg` is a real external file, not ours: "Kirchhoff-example-circuit-loops.svg" by MikeRun, CC BY-SA 4.0, from Wikimedia Commons, stored unchanged with its licence and source in `examples/CREDITS.md`. It exists so the import path can be shown on a drawing we did not author. The generated descriptions of that drawing are ours, and they are marked as generated wherever they appear.
