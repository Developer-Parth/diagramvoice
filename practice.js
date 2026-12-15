const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const SCORE_PREFIX = 'dv-exam-';

function numberWord(value) {
  return NUMBER_WORDS[value] || String(value);
}

function countWord(value) {
  const word = numberWord(value);
  return value === 1 ? `${word} question` : `${word} questions`;
}

function startWord(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function hashSeed(text) {
  let hash = 2166136261;
  const source = String(text || 'diagram');
  for (let index = 0; index < source.length; index += 1) {
    hash ^= source.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, random) {
  const out = list.slice();
  for (let index = out.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    const held = out[index];
    out[index] = out[swap];
    out[swap] = held;
  }
  return out;
}

function labelOptions(parts, correctPart, random) {
  const others = shuffle(parts.filter((part) => part.id !== correctPart.id), random).slice(0, 2);
  const options = shuffle([correctPart].concat(others), random).map((part) => ({
    id: part.id,
    label: part.label,
    correct: part.id === correctPart.id
  }));
  return options;
}

function countOptions(total, random) {
  const candidates = shuffle([total + 1, total + 2, total - 1, total - 2], random)
    .filter((value) => value > 0 && value !== total)
    .filter((value, index, list) => list.indexOf(value) === index)
    .slice(0, 2);
  return shuffle([total].concat(candidates), random).map((value) => ({
    id: String(value),
    label: value === 1 ? '1 part' : `${value} parts`,
    correct: value === total
  }));
}

function answerIndex(options) {
  return options.findIndex((option) => option.correct);
}

function generateRound(diagram, { seed = 0, count = 10 } = {}) {
  const parts = diagram.parts || [];
  if (!parts.length) return [];
  const random = makeRandom(hashSeed(diagram.id || diagram.title) + seed);
  const kinds = [];
  if (parts.length >= 2) {
    kinds.push('description');
    if (parts.some((part) => part.does)) kinds.push('job');
  }
  if (parts.length >= 3) kinds.push('position');
  if (!kinds.length) kinds.push('count');

  const sequence = [kinds[0]];
  const repeating = kinds.slice(1).concat(kinds);
  let cursor = 0;
  while (sequence.length < count) {
    sequence.push(repeating.length ? repeating[cursor % repeating.length] : kinds[0]);
    cursor += 1;
  }

  const order = shuffle(parts, random);
  const questions = [];

  for (let index = 0; index < count; index += 1) {
    const kind = sequence[index];
    if (kind === 'count') {
      const options = countOptions(parts.length, random);
      questions.push({
        kind,
        part: null,
        prompt: 'How many parts does this diagram have?',
        options,
        answerIndex: answerIndex(options),
        explain: `This diagram has ${numberWord(parts.length)} parts.`
      });
      continue;
    }
    const part = order[index % order.length];
    if (kind === 'description') {
      const options = labelOptions(parts, part, random);
      questions.push({
        kind,
        part,
        prompt: `Which part is described like this? ${part.spoken}`,
        options,
        answerIndex: answerIndex(options),
        explain: `${part.label}. ${part.does || ''}`.trim()
      });
      continue;
    }
    if (kind === 'job') {
      const options = labelOptions(parts, part, random);
      questions.push({
        kind,
        part,
        prompt: `Which part of this diagram does this job? ${part.does}`,
        options,
        answerIndex: answerIndex(options),
        explain: `${part.label}. ${part.does}`
      });
      continue;
    }
    const found = parts.findIndex((entry) => entry.id === part.id);
    const target = found > 0 ? part : parts[1];
    const before = parts[parts.findIndex((entry) => entry.id === target.id) - 1];
    const pool = parts.filter((entry) => entry.id !== target.id);
    const options = labelOptions(pool, before, random);
    questions.push({
      kind,
      part: before,
      prompt: `Which part comes just before the ${target.label} in the order a teacher would teach this?`,
      options,
      answerIndex: answerIndex(options),
      explain: `Just before the ${target.label} comes the ${before.label}.`
    });
  }

  return questions;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function readScore(diagramId) {
  try {
    const raw = window.localStorage.getItem(SCORE_PREFIX + diagramId);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function writeScore(diagramId, score) {
  try {
    window.localStorage.setItem(SCORE_PREFIX + diagramId, JSON.stringify(score));
  } catch (error) {
    return;
  }
}

function createExamMode({ mount, diagram, speech, onExit, onJumpToPart, label = 'Practice check' }) {
  const panel = element('section', 'dv-exam');
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'dv-exam-title');

  const title = element('h2', null, label);
  title.id = 'dv-exam-title';

  const progress = element('p', 'dv-exam-progress');
  progress.id = 'dv-exam-progress';

  const question = element('p', 'dv-exam-question');
  question.id = 'dv-exam-question';
  question.setAttribute('aria-describedby', 'dv-exam-progress');

  const optionsList = element('ol', 'dv-exam-options');
  optionsList.id = 'dv-exam-options';

  const status = element('p', 'dv-exam-status');
  status.id = 'dv-exam-status';
  status.setAttribute('role', 'status');

  const actions = element('div', 'dv-exam-actions');
  const makeButton = (text, act) => {
    const node = element('button', 'dv-exam-button', text);
    node.type = 'button';
    node.dataset.act = act;
    return node;
  };
  const repeatButton = makeButton('Repeat the question', 'repeat');
  const nextButton = makeButton('Next question', 'next');
  const jumpButton = makeButton('Go to this part', 'jump');
  const stopButton = makeButton('Stop speaking', 'stop');
  const exitButton = makeButton('Back to the diagram', 'exit');
  actions.append(repeatButton, nextButton, jumpButton, stopButton, exitButton);

  panel.append(title, progress, question, optionsList, status, actions);
  mount.append(panel);

  let phase = 'intro';
  let questions = [];
  let index = 0;
  let correctCount = 0;
  let missed = [];
  let reviewIndex = 0;
  let returnFocus = null;

  function announce(text) {
    status.textContent = text;
  }

  function speak(text) {
    if (speech) speech.speak(text);
  }

  function currentQuestion() {
    return questions[index] || null;
  }

  function questionSpeech(item) {
    const options = item.options.map((option, position) => `${numberWord(position + 1)}, ${option.label}`).join('. ');
    return `${item.prompt} Options. ${options}. Press the number of your answer.`;
  }

  function renderOptions(item) {
    optionsList.textContent = '';
    if (!item) return;
    item.options.forEach((option, position) => {
      const row = document.createElement('li');
      const node = element('button', 'dv-exam-option');
      node.type = 'button';
      node.setAttribute('aria-label', `Option ${position + 1}: ${option.label}`);
      node.append(element('span', 'dv-exam-key', String(position + 1)), element('span', 'dv-exam-label', option.label));
      node.dataset.index = String(position);
      if (phase !== 'question') node.setAttribute('aria-disabled', 'true');
      row.append(node);
      optionsList.append(row);
    });
  }

  function render() {
    const item = currentQuestion();
    if (phase === 'summary') {
      progress.textContent = 'Finished';
      question.textContent = `You got ${correctCount} out of ${questions.length}.`;
      optionsList.textContent = '';
      repeatButton.textContent = 'Hear the score again';
      nextButton.textContent = missed.length ? 'Review the parts you missed' : 'Try another round';
      jumpButton.hidden = true;
      return;
    }
    if (phase === 'review') {
      const part = missed[reviewIndex];
      progress.textContent = `Part ${reviewIndex + 1} of ${missed.length}`;
      question.textContent = part ? `${part.label}. ${part.spoken} ${part.does || ''}`.trim() : '';
      optionsList.textContent = '';
      repeatButton.textContent = 'Hear this part again';
      nextButton.textContent = reviewIndex + 1 < missed.length ? 'Next part' : 'Start another round';
      jumpButton.hidden = false;
      return;
    }
    progress.textContent = `Question ${index + 1} of ${questions.length}`;
    question.textContent = item ? item.prompt : '';
    repeatButton.textContent = 'Repeat the question';
    nextButton.textContent = 'Next question';
    jumpButton.hidden = true;
    renderOptions(item);
  }

  function start(seed = Date.now(), count = 10) {
    questions = generateRound(diagram, { seed, count });
    index = 0;
    correctCount = 0;
    missed = [];
    reviewIndex = 0;
    phase = 'question';
    render();
    const stored = readScore(diagram.id);
    const opening = stored
      ? `${label}. Last time you got ${numberWord(stored.correct)} out of ${numberWord(stored.total)}. Question one of ${numberWord(questions.length)}.`
      : `${label}. ${startWord(countWord(questions.length))} on the ${diagram.title}. Question one of ${numberWord(questions.length)}.`;
    announce('');
    speak(`${opening} ${currentQuestion() ? questionSpeech(currentQuestion()) : ''}`);
    focusFirstOption();
  }

  function focusFirstOption() {
    const first = optionsList.children[0] && optionsList.children[0].children[0];
    if (first && typeof first.focus === 'function') first.focus();
  }

  function answer(position) {
    if (phase !== 'question') return;
    const item = currentQuestion();
    if (!item || !item.options[position]) return;
    const chosen = item.options[position];
    if (chosen.correct) {
      correctCount += 1;
      announce(`Correct. ${item.explain}`);
      speak(`Correct. ${item.explain} Press Enter for the next question.`);
    } else {
      if (item.part && !missed.some((entry) => entry.id === item.part.id)) missed.push(item.part);
      const right = item.options[item.answerIndex];
      announce(`Not quite. The answer is ${right.label}. ${item.explain}`);
      speak(`Not quite. The answer is ${right.label}. ${item.explain} Press Enter for the next question.`);
    }
    phase = 'feedback';
    renderOptions(item);
    optionsList.querySelectorAll('button').forEach((node) => {
      node.setAttribute('aria-disabled', 'true');
      if (Number(node.dataset.index) === position) node.classList.add('is-chosen');
      if (item.options[Number(node.dataset.index)].correct) node.classList.add('is-correct');
    });
    if (typeof nextButton.focus === 'function') nextButton.focus();
  }

  function next() {
    if (phase === 'feedback') {
      index += 1;
      if (index >= questions.length) {
        finish();
        return;
      }
      phase = 'question';
      render();
      const item = currentQuestion();
      announce('');
      speak(`Question ${numberWord(index + 1)}. ${item ? questionSpeech(item) : ''}`);
      focusFirstOption();
      return;
    }
    if (phase === 'summary') {
      if (missed.length) {
        reviewIndex = 0;
        phase = 'review';
        render();
        speakReview();
      } else {
        start(Date.now());
      }
      return;
    }
    if (phase === 'review') {
      reviewIndex += 1;
      if (reviewIndex >= missed.length) {
        start(Date.now());
        return;
      }
      render();
      speakReview();
    }
  }

  function speakReview() {
    const part = missed[reviewIndex];
    if (!part) return;
    announce(`Part ${reviewIndex + 1} of ${missed.length}`);
    speak(`${part.label}. ${part.spoken} ${part.does || ''} Press Enter for the next part, or press G to go to it in the diagram.`);
  }

  function finish() {
    phase = 'summary';
    const stored = readScore(diagram.id);
    const best = stored && stored.best ? Math.max(stored.best, correctCount) : correctCount;
    writeScore(diagram.id, { correct: correctCount, total: questions.length, best });
    render();
    const tail = missed.length
      ? 'Press Enter to hear the parts you missed, or Escape to go back to the diagram.'
      : 'Every part correct. Press Enter to try another round, or Escape to go back to the diagram.';
    announce(`You got ${correctCount} out of ${questions.length}.`);
    speak(`You got ${numberWord(correctCount)} out of ${numberWord(questions.length)}. ${tail}`);
    if (typeof nextButton.focus === 'function') nextButton.focus();
  }

  function repeat() {
    if (phase === 'question' && currentQuestion()) {
      speak(questionSpeech(currentQuestion()));
      return;
    }
    if (phase === 'feedback') {
      const item = currentQuestion();
      const right = item.options[item.answerIndex];
      speak(`The answer is ${right.label}. ${item.explain}`);
      return;
    }
    if (phase === 'summary') {
      speak(`You got ${numberWord(correctCount)} out of ${numberWord(questions.length)}.`);
      return;
    }
    if (phase === 'review') speakReview();
  }

  function jump() {
    if (phase !== 'review') return;
    const part = missed[reviewIndex];
    if (!part || typeof onJumpToPart !== 'function') return;
    close();
    onJumpToPart(part.id);
  }

  function open() {
    returnFocus = document.activeElement;
    panel.hidden = false;
    start(Date.now());
  }

  function close() {
    if (panel.hidden) return;
    if (speech) speech.stop();
    panel.hidden = true;
    announce('Practice check closed.');
    const target = returnFocus && document.contains(returnFocus) ? returnFocus : null;
    if (target && typeof target.focus === 'function') target.focus();
    returnFocus = null;
    if (typeof onExit === 'function') onExit();
  }

  optionsList.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    answer(Number(button.dataset.index));
  });

  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (/^[1-9]$/.test(event.key) && phase === 'question') {
      event.preventDefault();
      answer(Number(event.key) - 1);
      return;
    }
    if (event.altKey && (event.key === 'r' || event.key === 'R')) {
      event.preventDefault();
      repeat();
      return;
    }
    if (event.altKey && (event.key === 's' || event.key === 'S')) {
      event.preventDefault();
      if (speech) speech.stop();
      announce('Stopped.');
      return;
    }
    if (event.key === 'g' || event.key === 'G') {
      if (phase === 'review') {
        event.preventDefault();
        jump();
      }
    }
  });

  panel.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || !button.dataset.act) return;
    const act = button.dataset.act;
    if (act === 'repeat') repeat();
    if (act === 'next') next();
    if (act === 'jump') jump();
    if (act === 'stop') {
      if (speech) speech.stop();
      announce('Stopped.');
    }
    if (act === 'exit') close();
  });

  return {
    panel,
    open,
    close,
    start,
    answer,
    next,
    get isOpen() {
      return !panel.hidden;
    },
    get score() {
      return { correct: correctCount, total: questions.length };
    },
    get missed() {
      return missed.slice();
    }
  };
}

window.DVExam = { createExamMode, generateRound };
