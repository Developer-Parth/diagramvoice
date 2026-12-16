# DiagramVoice

A science diagram that speaks, for the students who are told to skip the diagram question.

## What it is

A single web page that lets a blind or low-vision student explore a Class 9-12 science diagram with four arrow keys. Each part is spoken in the order a teacher teaches it, with its position announced so the student never loses their place. The same page draws the diagram for everyone else in the room, and highlights the part being spoken.

## Who it is for

A blind student in an Indian Class 9 or 10 science classroom, on a school laptop, with no account and no install. Also for the teacher standing next to them, and for the sighted classmate who wants to follow the same lesson.

The goal is SDG 4, quality education. The specific gap: a diagram-labelling question in a school paper is not difficult for a blind student, it is impossible, and they lose those marks every year without anyone deciding that they should.

## How to run it

- **On a laptop, offline:** download the folder, open `index.html` in Chrome. No server, no build step, no network needed. Everything except the optional model key works from the folder.
- **Online:** https://diagramvoice.vercel.app

## Keys

| Key | What it does |
| --- | --- |
| Right, Down | next part |
| Left, Up | previous part |
| Home, End | first part, last part |
| Space | say the current part again |
| Enter | read the measured values of this part |
| 1 to 9 | switch diagram |
| A | ask a question about this diagram |
| C | connections with other diagrams |
| E | practice check on this diagram |
| P | take this diagram home as text |
| M | voice on or off |
| S | stop speaking |
| H or ? | the full key list |
| Escape | close whatever is open and return to the diagram |

## The thirteen diagrams

1. Series circuit: one path for the current (Physics, Class 10, Electricity)
2. Concave mirror: image of an object placed between F and C (Physics, Class 10, Light)
3. Plant cell: the parts inside a leaf cell (Biology, Classes 9 and 11, The Fundamental Unit of Life)
4. Distance-time graph: reading speed from the slope (Physics, Class 9, Motion)
5. Punnett square: a cross between two heterozygous tall pea plants (Biology, Class 10, Heredity)
6. Human eye: the parts that focus light on the retina (Physics, Class 10, The Human Eye)
7. Human ear: how sound becomes a nerve signal (Physics, Class 9, Sound)
8. Sodium chloride: one electron changes hands (Chemistry, Class 10, Metals and Non-metals)
9. Bar magnet: the field lines around it (Physics, Class 10, Magnetic Effects of Electric Current)
10. Velocity-time graph: the slope is the acceleration (Physics, Class 9, Motion)
11. Human digestive system: one tube from mouth to anus (Biology, Class 10, Life Processes)
12. Refraction through a glass slab: the ray that comes out parallel (Physics, Class 10, Light)
13. Human heart: four chambers, two pumps in one (Biology, Class 10, Life Processes)

## Accuracy

Every description follows the NCERT textbook for that chapter, and the content pack records the traps: the Punnett square is the F2 cross of two heterozygous tall plants, never F1; the graph is called both distance-time and position-time because newer editions renamed it; the eye's focal length change is described as accommodation, not as zoom.

## What is not finished

- The question panel answers only from the thirteen diagrams loaded, so a question outside them gets a refusal rather than a guess.
- The keyboard and screen reader flow has been tested here, not yet with a blind student.
- There is no voice input.

## Built with

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies. What was generated with an AI assistant, what came from NCERT, and what is this project's own is listed in [DISCLOSURE.md](DISCLOSURE.md).

The eight-minute demo script is in [DEMO.md](DEMO.md).
