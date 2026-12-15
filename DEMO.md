# Eight minutes, in order

The slot is eight minutes. This runs to seven and a half, which leaves room for one interruption.

## 0:00 The need, then the goal

Open with the goal, not the product.

> Sustainable Development Goal 4, quality education. In an Indian Class 9 science paper, one question is a diagram with blank labels. A blind student cannot attempt it. Not badly, cannot attempt it. They are marked absent from those marks, quietly, for years.

> DiagramVoice is a web page that lets that student explore a science diagram by keyboard and hear it described, part by part, in the order a teacher teaches it. Every part. Every value. Their own questions answered from the diagram itself.

Say the goal first. Every judge in the room is scoring the link between the need and the goal, and they score it in the first thirty seconds.

## 0:45 What is on screen

> One page, no install, no account. Seven diagrams from the NCERT Class 9 and 10 science book: a series circuit, a concave mirror, a plant cell, a distance-time graph, a Punnett square, a human eye, a human ear.

> Left is the list of diagrams. Middle is the drawing. Right is what is being said, in text, for anyone watching.

## 1:00 The core loop, on the ear

Press 7 for the ear. Do not use the mouse from here to the end.

> Sound travels through this ear in a fixed order. I move through it with the arrow keys, and each part is spoken with its position, so I never lose my place.

Arrow through three or four parts. Let the room hear "Pinna, part 1 of 9", then the description.

> That position announcement matters more than it sounds. Without it a blind student has no idea whether they are at the start, the middle, or lost.

## 2:00 The drawing still works for sighted people

> The same page draws the diagram, and the part being spoken is highlighted. A sighted classmate or a teacher can follow the same lesson, and a partially sighted student can use both at once.

## 2:20 The question the diagram can answer

Press A, ask one question the diagram's own data answers, for example "what does the cochlea do". Let the answer be spoken.

> That answer comes from this diagram's recorded facts, not from a search and not from a guess.

Then ask one it cannot answer.

> What is the capital of France.

Let the refusal be heard.

> It refuses, and then it offers something it can answer. A student should never hit a dead end and not know why.

## 3:15 The practice check

This is the beat to rehearse. Say it before pressing E.

> This is the question a blind student has never been able to attempt: label the diagram.

Press E. Answer one question wrongly on purpose. Let the room hear the verdict, the right answer, and the reason.

> Ten questions, generated from the same diagram data, marked instantly, offline, no account, nothing sent anywhere. It is a practice check, not an exam, and it never touches a mark sheet.

Finish or press Escape, then press G on a missed part.

> And the score leads back into the diagram, on the exact part I got wrong.

## 4:15 Two diagrams, one idea

Press C on the ear.

> This is the connection a teacher makes and a diagram cannot show: light and sound both become electrical signals, and both are read in the brain, not in the sense organ. For a blind student, that is also the reason their ears can do the reading.

## 4:45 Take it home

Press P.

> One key gives the whole diagram as plain text, in teaching order, ready to print. It reads in any screen reader, and it prints to a braille embosser, so the student leaves with something they can revise from without a computer.

## 5:15 What is actually working

One line each. Do not editorialise.

> Seven diagrams, parts in teaching order, a spoken description for every part.
> Every part reachable by keyboard, with the position announced.
> A question panel that answers from the diagram and refuses outside it.
> A practice check that marks and leads back to what was missed.
> A printable version for braille.

## 6:00 The honest gaps, before anyone asks

> Three things are not finished. The question panel answers only from the seven diagrams we loaded, so a question outside them gets a refusal rather than a guess.
>
> We have tested the keyboard flow ourselves, in Chrome, with the screen reader and with the app's own voice. We have not yet tested it with a blind student. That is the next test, and it is the one that matters.
>
> And there is no voice input. A student types the question or uses the example questions.

## 7:00 Close on the student, not the code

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
2. Check the machine's volume and that the room can hear the voice from the back.
3. Have the URL typed into the address bar already, so the first thirty seconds are not spent typing.
4. Run the practice check once end to end so the score from that run is stored, then it opens with "Last time you got..." which shows the memory feature without extra words.
