# DiagramVoice, one page

**Goal: SDG 4, quality education.** A blind student in an Indian Class 9 or 10 science classroom loses the diagram-labelling question in every paper, every year, not because it is hard but because it cannot be attempted. DiagramVoice gives them that question.

**What it is.** One web page. A science diagram you can walk with four arrow keys, where every part is spoken in the order a teacher teaches it, with its position announced so the student never loses their place. The same page draws the diagram for everyone else in the room and highlights the part being spoken.

**Try it in sixty seconds.** Open https://diagramvoice.vercel.app. Press 7 for the human ear. Use the right arrow to move through nine parts. Press A and ask "what does the cochlea do", then ask "what is the capital of France" and hear it refuse. Press E for the practice check, answer one question, then press G to land back on the part you missed. Press P to see the same diagram as plain text, ready to print for a braille embosser.

**What works.**
- Seven NCERT diagrams: series circuit, concave mirror, plant cell, distance-time graph, Punnett square, human eye, human ear.
- Every part by keyboard, position announced, description spoken, values on demand.
- A question panel that answers only from the diagram's recorded facts and refuses outside them, offering something it can answer instead.
- A practice check of ten questions generated from the same data, marked instantly and offline, whose score leads back to the part you missed.
- A take-home sheet: the whole diagram as plain text in teaching order, for a screen reader or a braille printer.

**What is not finished, and we will say so first.** The question panel answers only from the seven diagrams loaded. The keyboard and screen-reader flow has been tested by us, not yet with a blind student. There is no voice input.

**How it is built.** Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies, no server. It runs from a folder on a school laptop with no wifi. Nothing a student does leaves the device: no account, no analytics, no upload. The optional model key is the only thing that would ever call a network, and without it the same panel answers offline.

**What we used.** Stated in full in DISCLOSURE.md in the repository: what was drafted with an AI assistant, what came from NCERT, what fonts and licences are used, and what was authored for this project.

Repository: https://github.com/Developer-Parth/diagramvoice
