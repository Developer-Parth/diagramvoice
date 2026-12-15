const RATE_DEFAULT = 0.95;
const RATE_KEY = 'dv-ask-rate';
const RATE_MIN = 0.6;
const RATE_MAX = 1.5;
const QUESTION_MAX = 240;
const SENTENCE_MAX = 180;

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'of', 'in', 'on', 'at', 'to', 'for',
  'and', 'or', 'but', 'if', 'then', 'that', 'this', 'these', 'those', 'it', 'its', 'there', 'here',
  'what', 'why', 'how', 'when', 'where', 'which', 'who', 'does', 'do', 'did', 'can', 'could', 'would',
  'should', 'you', 'me', 'my', 'i', 'we', 'us', 'tell', 'about', 'explain', 'please', 'mean', 'means',
  'happen', 'happens', 'work', 'works', 'with', 'from', 'not', 'no', 'yes', 'so', 'just', 'like'
]);

const SPEECH_REPLACEMENTS = [
  [/\u03a9/g, ' ohm '],
  [/\u00b0/g, ' degrees '],
  [/\u00d7/g, ' by '],
  [/\u00f7/g, ' divided by '],
  [/\u2192/g, ' to '],
  [/\u2248/g, ' about '],
  [/\u00b1/g, ' plus or minus '],
  [/%/g, ' percent '],
  [/\u03c0/g, ' pi '],
  [/[`*_#>|~]/g, ' '],
  [/\s+/g, ' ']
];

const ORDER_PATTERN = /(read|list|tell).*(all|everything|whole|order|parts)|what.*order|where.*(start|begin)|how many parts|first part|last part/i;
const COUNTERFACTUAL_PATTERN = /what if|happen.*if|if .*(break|stop|fail|remov|move|cut|disconnect|increase|decreas)|without the/i;
const WHY_PATTERN = /why|how come|what makes/i;
const WHERE_PATTERN = /where|position|next to|beside|inside|between/i;

function buildDiagramData(diagram) {
  const parts = (diagram.parts || []).map((part, index) => {
    const entry = {
      position: index + 1,
      id: part.id,
      label: part.label,
      spoken: part.spoken,
      does: part.does
    };
    if (part.aliases && part.aliases.length) entry.aliases = part.aliases;
    if (part.relations && part.relations.length) entry.relations = part.relations;
    if (part.facts && part.facts.length) entry.facts = part.facts;
    return entry;
  });
  const data = {
    title: diagram.title,
    teaches: diagram.teaches,
    narration: diagram.narration,
    parts
  };
  if (diagram.facts && diagram.facts.length) data.facts = diagram.facts;
  if (diagram.terms && diagram.terms.length) data.terms = diagram.terms;
  if (diagram.axes) data.axes = diagram.axes;
  return data;
}

function sanitizeForSpeech(text) {
  let out = String(text == null ? '' : text);
  for (const [pattern, replacement] of SPEECH_REPLACEMENTS) out = out.replace(pattern, replacement);
  out = out.replace(/\s+([,.!?;:])/g, '$1').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
  return out.trim();
}

function splitSentences(text) {
  const clean = sanitizeForSpeech(text);
  if (!clean) return [];
  const raw = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const out = [];
  for (let sentence of raw) {
    sentence = sentence.trim();
    while (sentence.length > SENTENCE_MAX) {
      const comma = sentence.lastIndexOf(', ', SENTENCE_MAX);
      const cut = comma > 60 ? comma + 1 : SENTENCE_MAX;
      out.push(sentence.slice(0, cut).trim());
      sentence = sentence.slice(cut).trim();
    }
    if (sentence) out.push(sentence);
  }
  return out;
}

function tokens(text) {
  return String(text == null ? '' : text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function contentTokens(text) {
  return tokens(text).filter((token) => !STOP_WORDS.has(token) && token.length > 1);
}

function findPart(diagram, question) {
  const asked = contentTokens(question);
  if (!asked.length) return null;
  let best = null;
  let bestScore = 0;
  (diagram.parts || []).forEach((part, index) => {
    const names = [part.label, part.id].concat(part.aliases || []).flatMap(contentTokens);
    const score = names.reduce((sum, name) => sum + (asked.includes(name) ? name.length + 2 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = { part, index };
    }
  });
  return bestScore >= 5 ? best : null;
}

function findTerm(terms, question) {
  const asked = contentTokens(question);
  if (!asked.length) return null;
  let best = null;
  let bestScore = 0;
  terms.forEach((term) => {
    const names = contentTokens(term.name);
    const score = names.reduce((sum, name) => sum + (asked.includes(name) ? name.length : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = term;
    }
  });
  return bestScore >= 4 ? best : null;
}

function overlaps(a, b) {
  let hits = 0;
  for (const token of a) if (b.includes(token) && token.length > 3) hits += 1;
  return hits >= 2;
}

function offers(diagram, match) {
  const parts = diagram.parts || [];
  const out = [];
  const first = parts.find((part) => !match || part.id !== match.part.id) || parts[0];
  if (first) out.push(`what the ${first.label} does`);
  const last = parts[parts.length - 1];
  if (last && (!first || last.id !== first.id)) out.push(`how the ${last.label} connects to the rest`);
  return out.slice(0, 2);
}

function refusal(diagram, match, kind) {
  const lead = kind === 'case'
    ? (match
      ? `This diagram does not say what happens to the ${match.part.label} in that case.`
      : 'This diagram does not say what happens in that case.')
    : 'This diagram does not show that.';
  const list = offers(diagram, match);
  if (!list.length) return lead;
  return `${lead} I can tell you ${list.join(', or ')}.`;
}

function exampleQuestions(diagram) {
  const parts = diagram.parts || [];
  const terms = diagram.terms || [];
  const out = [];
  if (parts[0]) out.push(`What is the ${parts[0].label}?`);
  if (parts[1]) out.push(`What does the ${parts[1].label} do?`);
  if (terms[0]) out.push(`What does ${terms[0].name} mean here?`);
  else if (parts.length > 2) out.push(`Where is the ${parts[parts.length - 1].label}?`);
  else out.push('Read the parts of this diagram in order.');
  return out.slice(0, 3);
}

function createLocalEngine(diagram) {
  const parts = diagram.parts || [];
  const terms = diagram.terms || [];
  const facts = diagram.facts || [];

  function answer(question) {
    const text = String(question == null ? '' : question).trim();
    if (!text) return 'Type a question about this diagram, or press Tab to hear one you can ask.';

    if (ORDER_PATTERN.test(text)) {
      if (!parts.length) return 'This diagram has no parts recorded yet.';
      const labels = parts.map((part) => part.label).join(', ');
      return `This diagram has ${parts.length} parts, in this order: ${labels}. Start with the first one, ${parts[0].label}.`;
    }

    const match = findPart(diagram, text);

    if (COUNTERFACTUAL_PATTERN.test(text)) {
      const partFact = match ? (match.part.facts || []).find((fact) => /if|when|without|break|stop/i.test(fact)) : null;
      if (partFact) return partFact;
      const diagramFact = facts.find((fact) => /if|when|without|break|stop/i.test(fact));
      if (diagramFact) return diagramFact;
      return refusal(diagram, match, 'case');
    }

    const term = findTerm(terms, text);
    if (term) return `${term.name}: ${term.meaning}`;

    if (match) {
      const position = `part ${match.index + 1} of ${parts.length}`;
      if (WHY_PATTERN.test(text)) {
        const why = (match.part.facts || [])[0];
        return `${match.part.label}, ${position}. ${why || match.part.does}`;
      }
      if (WHERE_PATTERN.test(text)) {
        const where = (match.part.relations || [])[0];
        if (where) return `${match.part.label}, ${position}. ${where}`;
      }
      return `${match.part.label}, ${position}. ${match.part.spoken} ${match.part.does}`;
    }

    const asked = contentTokens(text);
    const fact = facts.find((entry) => overlaps(contentTokens(entry), asked));
    if (fact) return fact;

    return refusal(diagram, null, 'unknown');
  }

  return {
    answer: async (question) => answer(question)
  };
}

function createModelEngine({ diagramId, endpoint, timeoutMs = 9000 }) {
  return {
    async answer(question, options = {}) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      if (options.signal) options.signal.addEventListener('abort', () => controller.abort(), { once: true });
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ diagramId, question: String(question).slice(0, QUESTION_MAX) }),
          signal: controller.signal
        });
        if (!response.ok) throw new Error(`ask endpoint returned ${response.status}`);
        const payload = await response.json();
        const answer = sanitizeForSpeech(payload && payload.answer);
        if (!answer) throw new Error('empty answer');
        return answer;
      } finally {
        clearTimeout(timer);
      }
    }
  };
}

function createFallbackEngine(engines) {
  const list = engines.filter(Boolean);
  return {
    async answer(question, options = {}) {
      let lastError = null;
      for (const engine of list) {
        try {
          const answer = await engine.answer(question, options);
          if (answer) return answer;
        } catch (error) {
          lastError = error;
        }
      }
      throw lastError || new Error('no engine answered');
    }
  };
}

class Speech {
  constructor({ rate = RATE_DEFAULT, lang = 'en-IN' } = {}) {
    this.rate = rate;
    this.lang = lang;
    this.voice = null;
    this.available = typeof window !== 'undefined' && 'speechSynthesis' in window;
    this.loadRate();
    if (this.available) {
      this.pickVoice();
      window.speechSynthesis.addEventListener('voiceschanged', () => this.pickVoice());
    }
  }

  pickVoice() {
    if (!this.available) return;
    const voices = window.speechSynthesis.getVoices().filter((voice) => /^en/i.test(voice.lang || ''));
    const indian = voices.find((voice) => /en[-_]in/i.test(voice.lang));
    const british = voices.find((voice) => /en[-_]gb/i.test(voice.lang));
    this.voice = indian || british || voices[0] || null;
  }

  loadRate() {
    if (typeof window === 'undefined') return;
    try {
      if (!window.localStorage) return;
      const saved = Number(window.localStorage.getItem(RATE_KEY));
      if (saved) this.rate = Math.min(RATE_MAX, Math.max(RATE_MIN, saved));
    } catch (error) {
      return;
    }
  }

  setRate(rate) {
    this.rate = Math.min(RATE_MAX, Math.max(RATE_MIN, Number(rate) || RATE_DEFAULT));
    try {
      if (window.localStorage) window.localStorage.setItem(RATE_KEY, String(this.rate));
    } catch (error) {
      return this.rate;
    }
    return this.rate;
  }

  get speaking() {
    return this.available && window.speechSynthesis.speaking;
  }

  speak(text) {
    if (!this.available) return;
    const sentences = splitSentences(text);
    if (!sentences.length) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();
    for (const sentence of sentences) {
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.rate = this.rate;
      utterance.lang = this.lang;
      if (this.voice) utterance.voice = this.voice;
      window.speechSynthesis.speak(utterance);
    }
  }

  stop() {
    if (!this.available) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();
  }
}

let audioContext = null;

function earcon(kind = 'think') {
  if (typeof window === 'undefined') return;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  if (!audioContext) audioContext = new Context();
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = kind === 'done' ? 660 : 440;
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.2);
}

function isTypingTarget(target) {
  if (!target || !target.tagName) return false;
  const tag = String(target.tagName).toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable === true;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function createAskPanel({ mount, diagram, engine, speech, useAppSpeech = true, onClose, onJumpToPart }) {
  const panel = element('section', 'dv-ask');
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'dv-ask-title');

  const title = element('h2', null, 'Ask about this diagram');
  title.id = 'dv-ask-title';

  const hint = element('p', 'dv-ask-hint',
    'Type a question and press Enter. Escape stops the answer and takes you back to the diagram. Alt R repeats the last answer. Alt S stops speaking.');
  hint.id = 'dv-ask-hint';

  const label = element('label', 'dv-ask-label', 'Your question');
  label.setAttribute('for', 'dv-ask-input');

  const input = document.createElement('input');
  input.id = 'dv-ask-input';
  input.className = 'dv-ask-input';
  input.type = 'text';
  input.autocomplete = 'off';
  input.maxLength = QUESTION_MAX;
  input.setAttribute('aria-describedby', 'dv-ask-hint dv-ask-status');

  const actions = element('div', 'dv-ask-actions');
  const makeButton = (text, act) => {
    const node = element('button', 'dv-ask-button', text);
    node.type = 'button';
    node.dataset.act = act;
    return node;
  };
  const askButton = makeButton('Ask', 'ask');
  const jumpButton = makeButton('Go to the part you asked about', 'jump');
  const repeatButton = makeButton('Repeat the answer', 'repeat');
  const stopButton = makeButton('Stop speaking', 'stop');
  const backButton = makeButton('Back to the diagram', 'back');
  actions.append(askButton, jumpButton, repeatButton, stopButton, backButton);

  const status = element('p', 'dv-ask-status');
  status.id = 'dv-ask-status';
  status.setAttribute('role', 'status');

  const answerBox = element('div', 'dv-ask-answer');
  answerBox.id = 'dv-ask-answer';
  answerBox.setAttribute('aria-live', 'off');

  const examplesTitle = element('h3', null, 'Questions you can ask');
  const examples = element('ul', 'dv-ask-examples');
  exampleQuestions(diagram).forEach((question) => {
    const item = document.createElement('li');
    const node = element('button', 'dv-ask-example', question);
    node.type = 'button';
    node.dataset.question = question;
    item.append(node);
    examples.append(item);
  });

  panel.append(title, hint, label, input, actions, status, answerBox, examplesTitle, examples);
  mount.append(panel);

  let lastAnswer = '';
  let lastQuestion = '';
  let lastPart = null;
  let busy = false;
  let returnFocus = null;
  let appSpeech = useAppSpeech;

  function announce(text) {
    status.textContent = text;
  }

  function speak(text) {
    if (appSpeech && speech) speech.speak(text);
  }

  function setAppSpeech(on) {
    appSpeech = Boolean(on);
    answerBox.setAttribute('aria-live', appSpeech ? 'off' : 'polite');
    status.setAttribute('aria-live', appSpeech ? 'off' : 'polite');
  }

  function open() {
    returnFocus = document.activeElement;
    panel.hidden = false;
    input.value = '';
    answerBox.textContent = lastAnswer;
    announce('Ask panel open. Type your question.');
    input.focus();
    speak('Ask about this diagram. Type your question and press Enter.');
  }

  function close() {
    if (panel.hidden) return;
    if (speech) speech.stop();
    panel.hidden = true;
    announce('Ask panel closed.');
    const target = returnFocus && document.contains(returnFocus) ? returnFocus : null;
    if (target && typeof target.focus === 'function') target.focus();
    returnFocus = null;
    if (typeof onClose === 'function') onClose();
  }

  function jump(partId) {
    if (typeof onJumpToPart !== 'function') return;
    close();
    onJumpToPart(partId);
  }

  async function run(question) {
    const text = String(question == null ? '' : question).trim();
    if (!text) {
      announce('Type a question first.');
      speak('Type a question first.');
      input.focus();
      return '';
    }
    if (busy) return '';
    busy = true;
    lastQuestion = text;
    if (speech) speech.stop();
    earcon('think');
    announce('Working out the answer.');
    let answer = '';
    try {
      answer = await engine.answer(text);
    } catch (error) {
      answer = 'I could not reach the answer just now. Press Enter to try again, or Alt R to hear the last answer.';
    } finally {
      busy = false;
    }
    lastAnswer = answer;
    lastPart = findPart(diagram, text);
    answerBox.textContent = answer;
    announce(lastPart ? `Answer ready. You can go to the ${lastPart.part.label}.` : 'Answer ready.');
    earcon('done');
    speak(answer);
    return answer;
  }

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      run(input.value);
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  });

  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.altKey && (event.key === 'r' || event.key === 'R')) {
      event.preventDefault();
      if (lastAnswer) {
        announce('Repeating the last answer.');
        speak(lastAnswer);
      } else {
        announce('There is no answer to repeat yet.');
        speak('There is no answer to repeat yet.');
      }
      return;
    }
    if (event.altKey && (event.key === 's' || event.key === 'S')) {
      event.preventDefault();
      if (speech) speech.stop();
      announce('Stopped.');
    }
  });

  panel.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.question) {
      input.value = button.dataset.question;
      run(button.dataset.question);
      return;
    }
    const act = button.dataset.act;
    if (act === 'ask') run(input.value);
    if (act === 'jump') {
      if (lastPart) jump(lastPart.part.id);
      else {
        announce('Ask about a part first.');
        speak('Ask about a part first.');
      }
    }
    if (act === 'repeat') {
      if (lastAnswer) {
        announce('Repeating the last answer.');
        speak(lastAnswer);
      } else {
        announce('There is no answer to repeat yet.');
      }
    }
    if (act === 'stop') {
      if (speech) speech.stop();
      announce('Stopped.');
    }
    if (act === 'back') close();
  });

  setAppSpeech(appSpeech);

  return {
    panel,
    open,
    close,
    ask: run,
    jump,
    setAppSpeech,
    get isOpen() {
      return !panel.hidden;
    },
    get lastAnswer() {
      return lastAnswer;
    },
    get lastQuestion() {
      return lastQuestion;
    }
  };
}


window.DVAsk = { Speech, buildDiagramData, createAskPanel, createFallbackEngine, createLocalEngine, createModelEngine, earcon, exampleQuestions, isTypingTarget, sanitizeForSpeech, splitSentences };
