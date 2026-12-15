# Scored against the rubric, honestly

Written before the event, from what is on the live site, not from what was intended. Where a mark is lost, it says why, and whether it was fixed or covered in the demo instead.

## 1. Need and the SDG link, 20 marks: 13

What earns marks: the demo opens on the goal, not the product. SDG 4, quality education, and a specific gap: a diagram-labelling question in a school science paper is not hard for a blind student, it is impossible, and they lose those marks every year. The product answers that gap directly rather than gesturing at accessibility in general.

What loses marks: we have not spoken to a blind student or a science teacher. The need is reasoned, not evidenced, and a judge is entitled to ask "how do you know". The closest official document, the CBSE circular on exemptions and concessions for candidates with benchmark disabilities, grants scribes, extra time and separate centres, and still leaves the diagram question itself out of reach. That is an argument, not a study.

Fix: the demo says plainly that we have not yet tested with a blind student and that it is the next test. Nothing else is honest here. Do not invent a statistic.

## 2. Originality and technical quality, 20 marks: 16

What earns marks: the combination is unusual. Audio-first keyboard exploration of a diagram, a practice check generated from the diagram's own data, a printable sheet that a braille embosser can take, and connections drawn between two diagrams. No framework, no build step, no dependencies, and it runs from a folder with no server. Two details a judge can check: the label-placement rule that keeps two labels from colliding and draws a leader to the part itself, and the question panel that refuses rather than guesses.

What loses marks: seven diagrams, all with hand-authored geometry, and no automated tests. A bigger content pack is work, not risk, but it is not done.

## 3. Working features, 20 marks: 18

Everything shown is live and was verified in a browser, not assumed: seven diagrams with keyboard navigation and spoken positions, the question panel answering from recorded facts and refusing outside them, the practice check with ten generated questions and a score, the connections panel, the take-home export, speech rate, the key list.

What loses marks: the model-backed answers have never been run against a real model, because there is no key and nothing here costs money. With no key the same panel answers offline, which is the path that has been tested.

## 4. Demo and explanation, 20 marks: 15

What earns marks: a timed eight-minute script with the SDG first, the practice check as the one rehearsed beat, three gaps volunteered before the judges ask, and prepared answers to the four questions most likely to come.

What loses marks: a live demo depends on the room's wifi and the laptop's voice. The script covers both: the page runs from a folder with no network, and the pre-stage list says to check volume and open the page once so the voice is warm. A judge who values rehearsal over content will still mark it down for having no recorded fallback if the machine dies.

## 5. Impact, accessibility and responsible AI, 20 marks: 16

What earns marks: accessibility is the product, not a feature. Every part is reachable by keyboard with its position announced. Status messages are polite and never cut across a description. The app's own voice and a screen reader do not talk over each other. Nothing a student does leaves the device: no account, no analytics, no upload. The practice score stays in that browser. The question panel answers only from the diagram's recorded facts and says so when it cannot, which is the responsible-AI answer made visible in behaviour rather than claimed in a slide.

What loses marks: the responsible-AI stance was only visible by using the app. It is now written where a judge will see it: the key list on the page says what the panel will and will not answer, and this file and the README say it plainly.

## Total: 78 of 100

The three marks that are genuinely out of reach tonight are the missing user evidence, the untested model path, and voice input. The rest is polish on things that already work.
