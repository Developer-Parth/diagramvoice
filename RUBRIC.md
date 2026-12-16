# Scored against the rubric, honestly

Written before the event, from what is on the live site, not from what was intended. Where a mark is lost, it says why, and whether it was fixed or covered in the demo instead.

## 1. Need and the SDG link, 20 marks: 18

What earns marks: the demo opens on the goal and then on the Board's own documents. CBSE's Class X Science sample paper for 2026-27 replaces 10 of 39 questions for visually impaired candidates with the line "For visually impaired students" and a different question; in the 2025-26 paper a "draw and label a ray diagram" question is replaced by "What is dispersion of light". Circular CBSE/COORD/112233/2019 lists the concessions and says they are "alternative type questions in lieu of questions having visual inputs". Circular Acad-57/2025 gives the candidate counts: 9,248 in Class 10 and 5,712 in Class 12 in 2025, rising. IIT Delhi's tactile graphics centre names the same gap. Every one of those is quoted from the official host, not summarised from a blog.

What loses marks: two. We still have no first-hand evidence from a blind student or a teacher, which is the only kind a judge cannot get from a document. And the strongest claim, that nothing gives them a diagram question to practise and be marked on, is an inference from not finding one, so it is spoken as "we could not find one" rather than as a fact.

The RPwD Act, section 17, is deliberately not cited: the section text could not be read from an official host in this session, so it is not quoted anywhere.

## 2. Originality and technical quality, 20 marks: 16

What earns marks: the combination is unusual. Audio-first keyboard exploration of a diagram, a practice check generated from the diagram's own data, a printable sheet that a braille embosser can take, and connections drawn between two diagrams. No framework, no build step, no dependencies, and it runs from a folder with no server. Two details a judge can check: the label-placement rule that keeps two labels from colliding and draws a leader to the part itself, and the question panel that refuses rather than guesses.

What loses marks: thirteen diagrams, all with hand-authored geometry, and no automated tests. A bigger content pack is work, not risk, but it is not done.

## 3. Working features, 20 marks: 18

Everything shown is live and was verified in a browser, not assumed: thirteen diagrams with keyboard navigation and spoken positions, the question panel answering from recorded facts and refusing outside them, the practice check with ten generated questions and a score, the connections panel, the take-home export, speech rate, the key list.

What loses marks: the model-backed answers have never been run against a real model, because there is no key and nothing here costs money. With no key the same panel answers offline, which is the path that has been tested.

## 4. Demo and explanation, 20 marks: 15

What earns marks: a timed eight-minute script with the SDG first, the practice check as the one rehearsed beat, three gaps volunteered before the judges ask, and prepared answers to the four questions most likely to come.

What loses marks: a live demo depends on the room's wifi and the laptop's voice. The script covers both: the page runs from a folder with no network, and the pre-stage list says to check volume and open the page once so the voice is warm. A judge who values rehearsal over content will still mark it down for having no recorded fallback if the machine dies.

## 5. Impact, accessibility and responsible AI, 20 marks: 16

What earns marks: accessibility is the product, not a feature. Every part is reachable by keyboard with its position announced. Status messages are polite and never cut across a description. The app's own voice and a screen reader do not talk over each other. Nothing a student does leaves the device: no account, no analytics, no upload. The practice score stays in that browser. The question panel answers only from the diagram's recorded facts and says so when it cannot, which is the responsible-AI answer made visible in behaviour rather than claimed in a slide.

What loses marks: the responsible-AI stance was only visible by using the app. It is now written where a judge will see it: the key list on the page says what the panel will and will not answer, and this file and the README say it plainly.

## Total: 83 of 100

The marks genuinely out of reach tonight are the missing first-hand user evidence, the untested model path, and voice input. The rest is polish on things that already work.
