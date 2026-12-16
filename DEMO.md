# Eight minutes, in order

The slot is eight minutes. This runs to seven and a half, which leaves room for one interruption.

## 0:00 The goal, then the evidence

Say the goal first. Then the three lines that carry it.

> Sustainable Development Goal 4, quality education.

> CBSE's own Class 10 science sample paper replaces ten of its thirty-nine questions for visually impaired students. One of them, in last year's paper, was "draw and label a ray diagram".

> The concession they get is a scribe and an extra hour, and the diagram question is swapped for a different one, so the skill is never asked and never practised.

> In 2025 that was 9,248 Class 10 and 5,712 Class 12 candidates in one board, and the Board says the number is rising every year.

The documents, if a judge asks: the Class X Science sample paper for 2026-27 and the one for 2025-26, both on cbseacademic.nic.in, which carry the line "For visually impaired students" followed by a different question; Circular CBSE/COORD/112233/2019, which lists the concessions and says "Alternative type questions are provided in lieu of questions having visual inputs"; and Circular Acad-57/2025 for the candidate counts.

> DiagramVoice gives them the question. One page, a science diagram you can walk with four arrow keys, every part spoken in the order a teacher teaches it, and a practice check that marks you and takes you back to the part you got wrong.

Do not say "there is no tool that does this". Say: we could not find one.

## 1:20 What is on screen

> One page, no install, no account. Thirteen diagrams from the NCERT Class 9 and 10 science book: a series circuit, a concave mirror, a plant cell, a distance-time graph, a Punnett square, a human eye, a human ear, sodium chloride losing and gaining an electron, the field lines around a bar magnet, a velocity-time graph, the human digestive system, a ray crossing a glass slab, and the human heart.

> Left is the list of diagrams. Middle is the drawing. Right is what is being said, in text, for anyone watching.

## 1:45 The core loop, on the ear

Press 7 for the ear. Do not use the mouse from here to the end.

> Sound travels through this ear in a fixed order. I move through it with the arrow keys, and each part is spoken with its position, so I never lose my place.

Arrow through three or four parts. Let the room hear "Pinna, part 1 of 9", then the description.

> That position announcement matters more than it sounds. Without it a blind student has no idea whether they are at the start, the middle, or lost.

## 2:45 The drawing still works for sighted people

> The same page draws the diagram, and the part being spoken is highlighted. A sighted classmate or a teacher can follow the same lesson, and a partially sighted student can use both at once.

## 3:05 The question the diagram can answer

Press A, ask one question the diagram's own data answers, for example "what does the cochlea do". Let the answer be spoken.

> That answer comes from this diagram's recorded facts, not from a search and not from a guess.

Then ask one it cannot answer.

> What is the capital of France.

Let the refusal be heard.

> It refuses, and then it offers something it can answer. A student should never hit a dead end and not know why.

## 4:00 The practice check

This is the beat to rehearse. Say it before pressing E.

> This is the question a blind student has never been able to attempt: label the diagram.

Press E. Answer one question wrongly on purpose. Let the room hear the verdict, the right answer, and the reason.

> Ten questions, generated from the same diagram data, marked instantly, offline, no account, nothing sent anywhere. It is a practice check, not an exam, and it never touches a mark sheet.

Finish or press Escape, then press G on a missed part.

> And the score leads back into the diagram, on the exact part I got wrong.

## 5:00 A diagram we did not make

This is the beat that answers the sharpest question a judge can ask: is this thirteen topics with audio, or a tool?

Have the file ready in the folder: `examples/examples/kirchhoff-circuit.svg`, a two-loop circuit from Wikimedia Commons by MikeRun, CC BY-SA 4.0, which we did not draw and have never seen.

> Every diagram so far had descriptions written for it. This one has none. It is a file from the internet, and I am going to drop it on the page in front of you.

Drag it onto the page. It appears in the list and opens.

> Seventeen parts, found from the drawing itself: its labels, its shapes and where they sit. Arrow through it and hear what it can say.

Arrow two or three parts.

> It tells me where each part is and what it is called. It does not tell me what the part does, because a drawing does not carry that, and it says so instead of inventing it. Every line it speaks ends by telling me it was generated and not written by a teacher. The thirteen prepared diagrams are the ones with the science in them; this is the one that proves the method works on anything.

If a judge asks whether it can read a photo: no, and say why. A photo needs text recognition, which this page does not do, and pretending otherwise is the kind of thing that fails in a room.

## 6:00 Two diagrams, one idea

Press C on the ear.

> This is the connection a teacher makes and a diagram cannot show: light and sound both become electrical signals, and both are read in the brain, not in the sense organ. For a blind student, that is also the reason their ears can do the reading.

## 6:20 Take it home

Press P.

> One key gives the whole diagram as plain text, in teaching order, ready to print. It reads in any screen reader, and it prints to a braille embosser, so the student leaves with something they can revise from without a computer.

## 6:40 What is actually working

One line each. Do not editorialise.

> Thirteen diagrams, parts in teaching order, a spoken description for every part.
> Every part reachable by keyboard, with the position announced.
> A question panel that answers from the diagram and refuses outside it.
> A practice check that marks and leads back to what was missed.
> A printable version for braille.

## 7:05 The honest gaps, before anyone asks

> Three things are not finished. The question panel answers only from the thirteen diagrams we loaded, so a question outside them gets a refusal rather than a guess.
>
> We have tested the keyboard flow ourselves, in Chrome, with the screen reader and with the app's own voice. We have not yet tested it with a blind student. That is the next test, and it is the one that matters.
>
> And there is no voice input. A student types the question or uses the example questions.

## 7:30 Close on the student, not the code

> Tomorrow, a blind student in a Class 9 classroom can open this on a school laptop, walk a diagram with four arrow keys, hear it, ask about it, test themselves on it, and print it in braille to take home. That is the whole of it. Thank you.

## If a judge asks

**Is the AI doing anything, or is this a script?**
A fixed sentence per part can be read without AI, and that is what the app does when a student steps through the diagram. What cannot be scripted is the student's own question about this diagram: "why does the current drop at the second resistor", "what happens if the lamp breaks". The answer has to be written from this diagram's recorded facts, and that is what the model does. With no model key the same panel answers from the diagram's own notes, so the page never stops working.

**Is this real marking?**
It is a practice check. Ten questions generated from the same verified diagram data, marked instantly and offline. It is not an exam and it never touches a mark sheet.

**Why not just use a screen reader on a PDF?**
A PDF gives you the diagram's caption, not its parts. A screen reader reads the whole page in the order it was built. This gives the parts in the order they are taught, with position announced, and it can be asked questions.

**What did you use to build it?**
Plain HTML, CSS and JavaScript. No framework, no build step, no server needed: the page runs by double-clicking the file. The two typefaces are IBM Plex Sans and IBM Plex Mono from Google Fonts. Speech is the browser's own speech engine. The diagram content follows the NCERT textbook for each chapter.

## Before going on stage

1. Open the page in Chrome, full screen, and press 7 for the ear once, so the voice is warm.
2. Have `examples/examples/kirchhoff-circuit.svg` visible on the desktop, so the import beat needs no file browser hunting.
3. Check the machine's volume and that the room can hear the voice from the back.
4. Have the URL typed into the address bar already, so the first thirty seconds are not spent typing.
5. Run the practice check once end to end so the score from that run is stored, then it opens with "Last time you got..." which shows the memory feature without extra words.
