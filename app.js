const DV = window.DVAsk;
const NS = 'http://www.w3.org/2000/svg';
const $ = (s, r = document) => r.querySelector(s);

const state = { di: 0, fi: 0, rate: 1, voice: null, data: [] };
const ui = {};

document.addEventListener('DOMContentLoaded', boot);

function boot() {
  ui.picker = $('#pickerList');
  ui.svg = $('#diagramSvg');
  ui.frame = $('.frame');
  ui.title = $('#diagramTitle');
  ui.note = $('#diagramNote');
  ui.judge = $('#diagramJudge');
  ui.index = $('#focusIndex');
  ui.label = $('#focusLabel');
  ui.say = $('#focusSay');
  ui.parts = $('#focusParts');
  ui.level = $('#levelFill');
  ui.srLine = $('#srLine');
  ui.askMount = $('#askMount');
  ui.panel = null;
  ui.voice = new DV.Speech();
  ui.voiceOn = true;
  ui.sheet = $('#helpSheet');
  ui.repeat = $('#repeatBtn');
  ui.connBtn = $('#connBtn');
  ui.practiceBtn = $('#practiceBtn');
  ui.exportBtn = $('#exportBtn');
  ui.connMount = $('#connMount');
  ui.examMount = $('#examMount');
  ui.exportSheet = $('#exportSheet');
  ui.exportText = $('#exportText');
  ui.exam = null;
  ui.importBtn = $('#importBtn');
  ui.importInput = $('#importInput');
  state.data = readDiagrams();
  if (!state.data.length) offerJsonData();
  renderPicker();
  if (state.data.length) loadDiagram(0, false);
  bindKeys();
  bindPointer();
  window.addEventListener('resize', sizeStage);
  bindControls();
  bindImportDrop();
  primeVoice();
}

function readDiagrams() {
  const raw = window.DIAGRAMS || (window.CONTENT && window.CONTENT.diagrams) || [];
  return raw.map(normDiagram);
}

function normDiagram(d, i) {
  const geo = (window.GEOMETRY && window.GEOMETRY[d.id]) || {};
  const parts = (d.parts || d.elements || []).map((e, n) => normElement(e, n, geo.parts || {}));
  return Object.assign({}, d, {
    id: d.id || 'diagram-' + (i + 1),
    title: d.title || d.name || 'Diagram ' + (i + 1),
    note: d.note || d.summary || '',
    subject: d.subject_source || d.subject || d.topic || '',
    sdg: d.sdg4_line || '',
    teaching: d.teaching_line_for_judge || '',
    opening: d.opening_narration || '',
    facts: d.facts || [],
    terms: d.terms || [],
    base: geo.base || [],
    parts,
    elements: parts
  });
}

function normElement(e, i, draws) {
  const rows = e.parts || e.values || e.details || (e.function ? [['What it does', e.function]] : []);
  const say = e.spoken || e.say || e.description || e.text || '';
  return Object.assign({}, e, {
    id: e.id || 'part-' + (i + 1),
    label: e.label || e.name || e.title || 'Part ' + (i + 1),
    say,
    spoken: say,
    does: e.function || e.does || '',
    facts: e.facts || [],
    relations: e.relations || [],
    aliases: e.aliases || [],
    parts: rows,
    draw: draws[e.id] || e.draw || []
  });
}

async function offerJsonData() {
  try {
    const [cr, gr] = await Promise.all([
      fetch('data/content.json', { cache: 'no-store' }),
      fetch('data/geometry.json', { cache: 'no-store' })
    ]);
    if (!cr.ok) return;
    const content = await cr.json();
    const geometry = gr.ok ? await gr.json() : {};
    window.GEOMETRY = geometry;
    const list = Array.isArray(content) ? content : content.diagrams;
    if (!Array.isArray(list) || !list.length) return;
    state.data = list.map(normDiagram);
    renderPicker();
    loadDiagram(0, true);
  } catch (err) {
    return;
  }
}

function renderPicker() {
  ui.picker.textContent = '';
  const foot = document.querySelector('.picker-foot');
  if (foot) {
    foot.textContent = state.data.length > 9
      ? 'Press 1 to 9 to jump, or tab to the list.'
      : 'Press 1 to ' + state.data.length + ' to switch.';
  }
  state.data.forEach((d, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'picker-item' + (i === state.di ? ' is-on' : '');
    b.dataset.di = String(i);
    const under = d.subject || (d.generated ? 'Imported diagram, generated descriptions' : '');
    b.innerHTML = '<span class="num">' + (i + 1) + '</span><span class="name">' + esc(d.title) +
      '<span class="what">' + esc(under) + '</span></span>';
    b.addEventListener('click', () => loadDiagram(i));
    li.appendChild(b);
    ui.picker.appendChild(li);
  });
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function loadDiagram(i, say = true) {
  if (!state.data[i]) return;
  state.di = i;
  state.fi = 0;
  const d = state.data[i];
  ui.title.textContent = d.title;
  ui.note.textContent = d.note;
  ui.judge.textContent = [d.sdg, d.teaching].filter(Boolean).join(' ');
  Array.from(ui.picker.children).forEach((li, n) => {
    li.firstChild.classList.toggle('is-on', n === i);
  });
  drawStage(d);
  focusTo(firstRealPart(d), false);
  mountAsk(d);
  mountConnections(d);
  mountPractice(d);
  if (say) speak((d.opening ? d.opening + ' ' : '') + spokenLine(d, 0));
}

function firstRealPart(d) {
  if (!d.generated || !d.elements) return 0;
  const at = d.elements.findIndex(el => el.label && el.label.indexOf('An unlabelled') !== 0);
  return at < 0 ? 0 : at;
}

function drawStage(d) {
  ui.svg.textContent = '';
  if (d.base && d.base.length) {
    const b = document.createElementNS(NS, 'g');
    b.setAttribute('class', 'base');
    d.base.forEach(op => b.appendChild(shape(op)));
    ui.svg.appendChild(b);
  }
  d.elements.forEach((el, i) => {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'el');
    g.dataset.i = String(i);
    if (el.nodes && el.nodes.length) {
      el.nodes.forEach(node => g.appendChild(node.cloneNode(true)));
    } else {
      el.draw.forEach(op => g.appendChild(shape(op)));
    }
    ui.svg.appendChild(g);
  });
  spaceLabels();
  fitStage();
}

function spaceLabels() {
  const gapX = 18;
  const gapY = 4;
  const items = [];
  Array.from(ui.svg.querySelectorAll('text')).forEach(t => {
    let b;
    try { b = t.getBBox(); } catch (err) { return; }
    if (!b || !b.width) return;
    let box = null;
    const g = t.parentNode;
    if (g && g.children) {
      let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
      Array.from(g.children).forEach(k => {
        if (k === t || k.tagName === 'text' || k.classList.contains('leader')) return;
        let kb;
        try { kb = k.getBBox(); } catch (err) { return; }
        if (!kb || (!kb.width && !kb.height)) return;
        x1 = Math.min(x1, kb.x); y1 = Math.min(y1, kb.y);
        x2 = Math.max(x2, kb.x + kb.width); y2 = Math.max(y2, kb.y + kb.height);
      });
      if (x1 !== Infinity) box = { x1: x1, y1: y1, x2: x2, y2: y2 };
    }
    items.push({
      t: t, x: b.x, y: b.y, w: b.width, h: b.height,
      x0: Number(t.getAttribute('x')) || b.x,
      y0: Number(t.getAttribute('y')) || b.y,
      box: box, dx: 0, dy: 0
    });
  });
  if (items.length < 2) return;
  items.sort((p, q) => p.y - q.y);
  const cap = Math.round((items[0].h || 12) + 6);
  const placed = [];
  const hits = (it, dx, dy) => placed.find(p =>
    it.x + dx < p.right + gapX && it.x + dx + it.w > p.left - gapX &&
    it.y + dy < p.bottom + gapY && it.y + dy + it.h > p.top - gapY);
  const search = (it, stepMax, spread) => {
    for (let step = 1; step <= stepMax; step++) {
      const dy = Math.min(cap, step * 7);
      const offs = [0, spread * step, -spread * step, spread * step * 2, -spread * step * 2];
      for (let k = 0; k < offs.length; k++) {
        if (!hits(it, offs[k], dy)) return { dx: offs[k], dy: dy };
      }
    }
    return null;
  };
  items.forEach(it => {
    if (hits(it, 0, 0)) {
      let found = search(it, 6, 12);
      if (!found) {
        it.t.setAttribute('font-size', '9.5');
        let nb;
        try { nb = it.t.getBBox(); } catch (err) { nb = null; }
        if (nb && nb.width) { it.x = nb.x; it.y = nb.y; it.w = nb.width; it.h = nb.height; }
        found = search(it, 6, 14);
      }
      if (found) { it.dx = found.dx; it.dy = found.dy; }
    }
    if (it.dx || it.dy) {
      it.t.setAttribute('x', String(Math.round((it.x0 + it.dx) * 10) / 10));
      it.t.setAttribute('y', String(Math.round((it.y0 + it.dy) * 10) / 10));
      const lx = it.x + it.dx + it.w / 2;
      let px = lx, py = it.y0 + it.dy;
      if (it.box) {
        px = Math.max(it.box.x1, Math.min(it.box.x2, lx));
        py = (it.y + it.dy + it.h / 2) < (it.box.y1 + it.box.y2) / 2 ? it.box.y1 : it.box.y2;
      }
      const below = py > it.y + it.dy + it.h / 2;
      const ly = below ? it.y + it.dy : it.y + it.dy + it.h;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('class', 'leader');
      line.setAttribute('x1', String(Math.round(lx)));
      line.setAttribute('y1', String(Math.round(ly)));
      line.setAttribute('x2', String(Math.round(px)));
      line.setAttribute('y2', String(Math.round(py)));
      if (it.t.parentNode) it.t.parentNode.insertBefore(line, it.t);
    }
    placed.push({ top: it.y + it.dy, bottom: it.y + it.dy + it.h, left: it.x + it.dx, right: it.x + it.dx + it.w });
  });
}

function fitStage() {
  let bb;
  try { bb = ui.svg.getBBox(); } catch (err) { return; }
  if (!bb || !bb.width || !bb.height) return;
  const current = state.data[state.di];
  const pad = current && current.generated ? Math.max(6, Math.round(bb.width * 0.03)) : 26;
  const box = [bb.x - pad, bb.y - pad, bb.width + pad * 2, bb.height + pad * 2].map(n => Math.round(n));
  ui.svg.setAttribute('viewBox', box.join(' '));
  sizeStage();
  requestAnimationFrame(sizeStage);
}

function sizeStage() {
  if (!ui.frame || !ui.svg) return;
  const box = (ui.svg.getAttribute('viewBox') || '').split(' ').map(Number);
  if (box.length !== 4 || !box[2] || !box[3]) return;
  const aspect = box[2] / box[3];
  const availW = ui.frame.clientWidth - 24;
  const availH = ui.frame.clientHeight - 24;
  if (availW <= 0 || availH <= 0) return;
  let w = availW;
  let h = w / aspect;
  if (h > availH) {
    h = availH;
    w = h * aspect;
  }
  ui.svg.style.width = Math.round(w) + 'px';
  ui.svg.style.height = Math.round(h) + 'px';
}

function shape(op) {
  const node = document.createElementNS(NS, op.t);
  const map = ['x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'w', 'h', 'd', 'points', 'width', 'height'];
  if (op.t === 'rect') {
    node.setAttribute('x', op.x);
    node.setAttribute('y', op.y);
    node.setAttribute('width', op.w);
    node.setAttribute('height', op.h);
    if (op.rx) node.setAttribute('rx', op.rx);
  } else if (op.t === 'text') {
    node.setAttribute('x', op.x);
    node.setAttribute('y', op.y);
    node.setAttribute('text-anchor', op.anchor || 'start');
    node.textContent = op.s;
    node.setAttribute('class', op.cls || 'note');
    return node;
  } else {
    map.forEach(k => {
      if (op[k] !== undefined && !(op.t === 'rect' && ['x', 'y'].includes(k))) {
        node.setAttribute(k, op[k]);
      }
    });
  }
  if (op.cls) node.setAttribute('class', op.cls);
  return node;
}

function focusTo(i, say = true) {
  const d = state.data[state.di];
  if (!d) return;
  const n = d.elements.length;
  state.fi = (i + n) % n;
  Array.from(ui.svg.children).forEach((g, k) => {
    g.classList.toggle('is-on', k === state.fi);
  });
  const el = d.elements[state.fi];
  ui.index.textContent = (state.fi + 1) + ' of ' + n;
  ui.label.textContent = el.label;
  ui.say.textContent = el.say;
  ui.parts.textContent = '';
  el.parts.forEach(pair => {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = pair[0];
    dd.textContent = pair[1];
    ui.parts.appendChild(dt);
    ui.parts.appendChild(dd);
  });
  if (say) speak(spokenLine(d, state.fi));
}

function spokenLine(d, i) {
  const el = d.elements[i];
  return el.label + '. ' + el.say + ' ' + (i + 1) + ' of ' + d.elements.length + '.';
}

function valuesLine(d, i) {
  const el = d.elements[i];
  if (!el.parts.length) return el.say;
  return el.parts.map(p => p[0] + ': ' + p[1] + '.').join(' ');
}

function announce(text) {
  if (!ui.srLine || !text) return;
  ui.srLine.textContent = '';
  window.setTimeout(() => {
    ui.srLine.textContent = text;
  }, 40);
}

function speak(text) {
  if (!text) return;
  if (!ui.voiceOn) { announce(text); return; }
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = state.rate;
  u.pitch = 1;
  if (state.voice) u.voice = state.voice;
  u.onstart = () => document.body.classList.add('is-speaking');
  u.onboundary = ev => {
    const p = text.length ? Math.min(1, ev.charIndex / text.length) : 0;
    ui.level.style.width = (p * 100).toFixed(1) + '%';
  };
  u.onend = () => {
    document.body.classList.remove('is-speaking');
    ui.level.style.width = '0%';
  };
  window.speechSynthesis.speak(u);
}

function primeVoice() {
  if (!window.speechSynthesis) return;
  const pick = () => {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;
    const wants = ['en-IN', 'en-GB', 'en-US'];
    for (const tag of wants) {
      const hit = voices.find(v => v.lang && v.lang.toLowerCase().indexOf(tag.toLowerCase()) === 0 && v.localService);
      if (hit) { state.voice = hit; return; }
    }
    state.voice = voices.find(v => v.lang && v.lang.indexOf('en') === 0) || voices[0];
  };
  pick();
  window.speechSynthesis.addEventListener('voiceschanged', pick);
}

function trapSheetTab(ev) {
  if (ev.key !== 'Tab') return false;
  const sheet = [ui.sheet, ui.exportSheet].find(node => node && !node.hidden);
  if (!sheet) return false;
  const items = Array.from(sheet.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
    .filter(node => !node.disabled && node.getClientRects().length);
  if (!items.length) return false;
  const first = items[0];
  const last = items[items.length - 1];
  const inside = sheet.contains(document.activeElement);
  if (ev.shiftKey && (!inside || document.activeElement === first)) {
    ev.preventDefault();
    last.focus();
    return true;
  }
  if (!ev.shiftKey && (!inside || document.activeElement === last)) {
    ev.preventDefault();
    first.focus();
    return true;
  }
  return false;
}

function bindKeys() {
  document.addEventListener('keydown', ev => {
    const t = ev.target;
    if (trapSheetTab(ev)) return;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) {
      if (ev.key === 'Escape') t.blur();
      return;
    }
    const control = t && t.closest ? t.closest('button, a[href], select, summary') : null;
    if (control && (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar')) return;
    const inExam = t && t.closest && t.closest('.dv-exam');
    if (inExam) {
      const held = ['Enter', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
      if (held.indexOf(ev.key) >= 0 || /^[1-9]$/.test(ev.key)) return;
    }
    const d = state.data[state.di];
    if (!d) return;
    switch (ev.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        ev.preventDefault(); focusTo(state.fi + 1); break;
      case 'ArrowLeft':
      case 'ArrowUp':
        ev.preventDefault(); focusTo(state.fi - 1); break;
      case 'Home':
        ev.preventDefault(); focusTo(0); break;
      case 'End':
        ev.preventDefault(); focusTo(d.elements.length - 1); break;
      case ' ':
      case 'Spacebar':
        ev.preventDefault(); speak(spokenLine(d, state.fi)); break;
      case 'Enter':
        ev.preventDefault(); speak(valuesLine(d, state.fi)); break;
      case '?':
        ev.preventDefault(); toggleSheet(true); break;
      case 'm':
      case 'M':
        ev.preventDefault(); toggleVoice(); break;
      case 'h':
      case 'H':
        ev.preventDefault(); toggleSheet(true); break;
      case 'Escape':
        if (ui.panel && ui.panel.close) ui.panel.close();
        toggleSheet(false);
        toggleConnections(false);
        closeExport(); break;
      case 's':
      case 'S':
        window.speechSynthesis && window.speechSynthesis.cancel(); break;
      case 'a':
      case 'A':
        ev.preventDefault(); if (ui.panel) ui.panel.open(); break;
      case 'c':
      case 'C':
        ev.preventDefault(); toggleConnections(); break;
      case 'e':
      case 'E':
        ev.preventDefault(); openPractice(); break;
      case 'p':
      case 'P':
        ev.preventDefault(); openExport(); break;
      default:
        if (/^[1-9]$/.test(ev.key) && state.data[Number(ev.key) - 1]) {
          ev.preventDefault();
          loadDiagram(Number(ev.key) - 1);
        }
    }
  });
}

function bindPointer() {
  ui.svg.addEventListener('click', ev => {
    const g = ev.target.closest('g.el');
    if (g) focusTo(Number(g.dataset.i));
  });
  ui.repeat.addEventListener('click', () => {
    const d = state.data[state.di];
    if (d) speak(spokenLine(d, state.fi));
  });
}

function bindControls() {
  Array.from(document.querySelectorAll('.speed-btn')).forEach(b => {
    b.addEventListener('click', () => {
      state.rate = Number(b.dataset.rate);
      Array.from(document.querySelectorAll('.speed-btn')).forEach(x => x.classList.toggle('is-on', x === b));
      const d = state.data[state.di];
      if (d) speak(spokenLine(d, state.fi));
    });
  });
  $('#helpBtn').addEventListener('click', () => toggleSheet(true));
  if (ui.importBtn && ui.importInput) {
    ui.importBtn.addEventListener('click', () => ui.importInput.click());
    ui.importInput.addEventListener('change', () => {
      const file = ui.importInput.files && ui.importInput.files[0];
      if (file) importDiagram(file);
      ui.importInput.value = '';
    });
  }
  if (ui.connBtn) ui.connBtn.addEventListener('click', () => toggleConnections());
  if (ui.practiceBtn) ui.practiceBtn.addEventListener('click', openPractice);
  if (ui.exportBtn) ui.exportBtn.addEventListener('click', openExport);
  if (ui.exportSheet) {
    $('#exportClose').addEventListener('click', closeExport);
    $('#exportCopy').addEventListener('click', copyExport);
    $('#exportPrint').addEventListener('click', () => window.print());
    $('#exportDownload').addEventListener('click', downloadExport);
    ui.exportSheet.addEventListener('click', ev => {
      if (ev.target === ui.exportSheet) closeExport();
    });
  }
  $('#sheetClose').addEventListener('click', () => toggleSheet(false));
  ui.sheet.addEventListener('click', ev => {
    if (ev.target === ui.sheet) toggleSheet(false);
  });
}

function toggleSheet(open) {
  ui.sheet.hidden = !open;
  if (open) {
    $('#sheetClose').focus();
  } else {
    $('#helpBtn').focus();
  }
}

function mountAsk(d) {
  if (!ui.askMount) return;
  ui.askMount.textContent = '';
  const endpoint = window.DV_ASK_ENDPOINT || '/api/ask';
  ui.panel = DV.createAskPanel({
    mount: ui.askMount,
    diagram: d,
    speech: ui.voice,
    useAppSpeech: ui.voiceOn,
    engine: DV.createFallbackEngine([
      DV.createModelEngine({ diagramId: d.id, endpoint }),
      DV.createLocalEngine(d)
    ]),
    onJumpToPart: index => focusTo(index),
    onClose: () => $('#stage').focus()
  });
}

function toggleVoice() {
  ui.voiceOn = !ui.voiceOn;
  const d = state.data[state.di];
  if (ui.panel) mountAsk(d);
  if (!ui.voiceOn) {
    window.speechSynthesis && window.speechSynthesis.cancel();
    announce('App voice off. Your screen reader does the talking. ' + spokenLine(d, state.fi));
    return;
  }
  speak('App voice on.');
}
function askFromNotes(question, d) {
  const words = question.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2);
  let best = null;
  let bestScore = 0;
  d.elements.forEach(el => {
    const hay = (el.label + ' ' + el.say + ' ' + el.parts.map(p => p.join(' ')).join(' ')).toLowerCase();
    let score = 0;
    words.forEach(w => { if (hay.indexOf(w) !== -1) score += 1; });
    if (score > bestScore) { bestScore = score; best = el; }
  });
  if (!best) {
    const names = d.elements.slice(0, 3).map(e => e.label).join(', ');
    return 'This diagram does not answer that. It covers ' + names + ' and the parts around them.';
  }
  const values = best.parts.length ? ' ' + best.parts.map(p => p[0] + ': ' + p[1] + '.').join(' ') : '';
  return best.label + '. ' + best.say + values;
}


function mountConnections(d) {
  if (!ui.connMount || !ui.connBtn) return;
  const all = window.CONNECTIONS || [];
  const mine = all.filter(c => (c.diagrams || []).indexOf(d.id) >= 0);
  ui.connMount.textContent = '';
  ui.connBtn.hidden = mine.length === 0;
  ui.connBtn.textContent = 'Connections (' + mine.length + ')';
  if (!mine.length) {
    ui.connMount.hidden = true;
    return;
  }
  const head = document.createElement('p');
  head.className = 'mono conn-head';
  head.textContent = 'This diagram, seen next to others';
  const list = document.createElement('ul');
  list.className = 'conn-list';
  mine.forEach(c => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'conn-item';
    const t = document.createElement('span');
    t.className = 'conn-title';
    t.textContent = c.title;
    const w = document.createElement('span');
    w.className = 'conn-why';
    w.textContent = c.why_for_teacher_and_judge || '';
    b.append(t, w);
    b.addEventListener('click', () => speak(c.title + '. ' + c.spoken));
    li.appendChild(b);
    list.appendChild(li);
  });
  ui.connMount.append(head, list);
}

function toggleConnections(force) {
  if (!ui.connMount || ui.connMount.hidden === false && force === undefined) {
    if (ui.connMount) ui.connMount.hidden = true;
    return;
  }
  const open = force === undefined ? ui.connMount.hidden : !!force;
  ui.connMount.hidden = !open;
  if (open) {
    const first = ui.connMount.querySelector('.conn-item');
    if (first) first.focus();
  }
}

function voiceGate() {
  return {
    speak(text) {
      if (ui.voiceOn) ui.voice.speak(text);
      else announce(text);
    },
    stop() {
      ui.voice.stop();
    },
    get speaking() {
      return ui.voice.speaking;
    }
  };
}

function mountPractice(d) {  if (!ui.examMount || !window.DVExam) return;
  ui.examMount.textContent = '';
  ui.exam = null;
  if (!d.elements || d.elements.length < 2) {
    if (ui.practiceBtn) ui.practiceBtn.hidden = true;
    return;
  }
  if (ui.practiceBtn) {
    ui.practiceBtn.hidden = false;
    ui.practiceBtn.textContent = d.generated ? 'Layout check' : 'Practice check';
  }
  ui.exam = window.DVExam.createExamMode({
    mount: ui.examMount,
    diagram: d,
    speech: voiceGate(),
    label: d.generated ? 'Layout check' : 'Practice check',
    onExit: () => $('#stage').focus(),
    onJumpToPart: id => {
      const at = d.elements.findIndex(el => el.id === id);
      if (at >= 0) focusTo(at);
    }
  });
}

function openPractice() {
  if (!ui.exam) return;
  ui.examMount.hidden = false;
  ui.exam.open();
}

function buildExportText(d) {
  const lines = [];
  lines.push('DIAGRAMVOICE: TAKE THIS DIAGRAM HOME');
  lines.push('');
  lines.push(d.title);
  if (d.sdg) lines.push(d.sdg);
  if (d.teaching) lines.push(d.teaching);
  lines.push('');
  lines.push('PARTS, IN TEACHING ORDER');
  lines.push('');
  d.elements.forEach((el, i) => {
    lines.push((i + 1) + '. ' + el.label);
    if (el.say) lines.push('   ' + el.say);
    (el.parts || []).forEach(row => {
      lines.push('   ' + row[0] + ': ' + row[1]);
    });
    lines.push('');
  });
  if (d.facts && d.facts.length) {
    lines.push('FACTS TO REMEMBER');
    lines.push('');
    d.facts.forEach(f => lines.push('- ' + f));
    lines.push('');
  }
  if (d.terms && d.terms.length) {
    lines.push('WORDS');
    lines.push('');
    d.terms.forEach(t => {
      const word = Array.isArray(t) ? t[0] : (t.term || t.word || '');
      const meaning = Array.isArray(t) ? t[1] : (t.meaning || t.definition || '');
      lines.push('- ' + word + ': ' + meaning);
    });
    lines.push('');
  }
  lines.push('Prepared with DiagramVoice. Diagram descriptions follow the NCERT textbook for this chapter.');
  return lines.join('\n');
}

function openExport() {
  const d = state.data[state.di];
  if (!d || !ui.exportSheet) return;
  ui.exportText.textContent = buildExportText(d);
  ui.exportSheet.hidden = false;
  ui.exportText.focus();
}

function closeExport() {
  if (ui.exportSheet) ui.exportSheet.hidden = true;
}

function copyExport() {
  const text = ui.exportText ? ui.exportText.textContent : '';
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text);
  }
}

function downloadExport() {
  const d = state.data[state.di];
  const text = ui.exportText ? ui.exportText.textContent : '';
  if (!text) return;
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = (d ? d.id : 'diagram') + '-take-home.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}


async function importDiagram(file) {
  if (!window.DVImport) return;
  const result = await window.DVImport.fromFile(file);
  if (result.error) {
    sayImportError(result.error);
    return;
  }
  const diagram = result.diagram;
  const existing = state.data.findIndex(d => d.id === diagram.id);
  if (existing >= 0) state.data.splice(existing, 1);
  state.data.push(diagram);
  renderPicker();
  loadDiagram(state.data.length - 1);
  if (ui.importNote) ui.importNote.textContent = 'Imported ' + diagram.title + '. Generated descriptions.';
}

function sayImportError(message) {
  if (ui.importNote) ui.importNote.textContent = message;
  speak(message);
}

function bindImportDrop() {
  const zone = document.body;
  ['dragenter', 'dragover'].forEach(type => {
    zone.addEventListener(type, ev => {
      if (!ev.dataTransfer || Array.from(ev.dataTransfer.types || []).indexOf('Files') < 0) return;
      ev.preventDefault();
      document.body.classList.add('is-dropping');
    });
  });
  ['dragleave', 'drop'].forEach(type => {
    zone.addEventListener(type, ev => {
      if (type === 'dragleave' && ev.relatedTarget) return;
      document.body.classList.remove('is-dropping');
    });
  });
  zone.addEventListener('drop', ev => {
    if (!ev.dataTransfer || !ev.dataTransfer.files || !ev.dataTransfer.files.length) return;
    ev.preventDefault();
    importDiagram(ev.dataTransfer.files[0]);
  });
}
