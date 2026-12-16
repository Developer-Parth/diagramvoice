# DiagramVoice, one page

**Goal: SDG 4, quality education.**

**The need, in the Board's own documents.** CBSE's Class X Science sample paper for 2026-27 carries the line "For visually impaired students" followed by a different question on 10 of its 39 questions. In the 2025-26 paper, question 35 asks candidates to "draw and label a ray diagram that shows the defect of vision"; the visually impaired candidate is asked "What is dispersion of light" instead. Circular CBSE/COORD/112233/2019 lists what a candidate gets: a scribe, 60 minutes of extra time, and "alternative type questions in lieu of questions having visual inputs". So the diagram question is not failed, it is removed, and a skill that is never asked is never taught. In 2025 that was 9,248 Class 10 and 5,712 Class 12 candidates in one board, and CBSE Circular Acad-57/2025 says the number is rising every year. IIT Delhi's tactile graphics centre names the same gap: access to diagrams is a key challenge in science education, and students drop science after class 8 partly because of it.

We could not find an accessible tool that lets a blind student answer a diagram question and be marked on it. That is stated as a search result, not as a claim that none exists.

**What it is.** One web page. A science diagram you can walk with four arrow keys, where every part is spoken in the order a teacher teaches it, with its position announced so the student never loses their place. The same page draws the diagram for everyone else in the room and highlights the part being spoken.

**Try it in sixty seconds.** Open https://diagramvoice.vercel.app. Press 7 for the human ear. Use the right arrow to move through nine parts. Press A and ask "what does the cochlea do", then ask "what is the capital of France" and hear it refuse. Press E for the practice check, answer one question, then press G to land back on the part you missed. Press P to see the same diagram as plain text, ready to print for a braille embosser.

**What works.**
- Ten NCERT diagrams: series circuit, concave mirror, plant cell, distance-time graph, Punnett square, human eye, human ear, sodium chloride ionic bonding, bar magnet field lines, velocity-time graph, human digestive system, refraction through a glass slab, human heart.
- Every part by keyboard, position announced, description spoken, values on demand.
- A question panel that answers only from the diagram's recorded facts and refuses outside them, offering something it can answer instead.
- A practice check of ten questions generated from the same data, marked instantly and offline, whose score leads back to the part you missed.
- A take-home sheet: the whole diagram as plain text in teaching order, for a screen reader or a braille printer.
- An import path: drop any labelled SVG diagram, including one we have never seen, and it becomes explorable from its own labels and shapes. The descriptions are generated from the drawing, say so out loud, and admit they cannot know what a part does. `examples/examples/kirchhoff-circuit.svg` is a real Wikimedia Commons circuit used to prove it.

**What is not finished, and we will say so first.** The import reads SVG only, not photos or PNGs, because text recognition is not something this page does. On an imported diagram the check is a layout check, not a science check, and it is named that way. The question panel answers only from the thirteen prepared diagrams. The keyboard and screen-reader flow has been tested by us, not yet with a blind student. There is no voice input.

**How it is built.** Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies, no server. It runs from a folder on a school laptop with no wifi. Nothing a student does leaves the device: no account, no analytics, no upload. The optional model key is the only thing that would ever call a network, and without it the same panel answers offline.

**What we used.** Stated in full in DISCLOSURE.md in the repository: what was drafted with an AI assistant, what came from NCERT, what fonts and licences are used, and what was authored for this project.

Repository: https://github.com/Developer-Parth/diagramvoice
