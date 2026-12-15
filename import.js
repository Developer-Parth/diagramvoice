const IMP_NS = 'http://www.w3.org/2000/svg';
const IMP_SHAPES = ['path', 'line', 'rect', 'circle', 'ellipse', 'polygon', 'polyline'];
const IMP_SKIP = ['defs', 'clipPath', 'mask', 'marker', 'pattern', 'style', 'title', 'desc', 'metadata'];

function impText(node) {
  return (node.textContent || '').replace(/\s+/g, ' ').trim();
}

function impHost() {
  let host = document.querySelector('#importHost');
  if (!host) {
    host = document.createElement('div');
    host.id = 'importHost';
    host.setAttribute('aria-hidden', 'true');
    document.body.appendChild(host);
  }
  return host;
}

function impBox(node) {
  try {
    const b = node.getBBox();
    if (!b || (!b.width && !b.height)) return null;
    return { x: b.x, y: b.y, w: b.width, h: b.height, cx: b.x + b.width / 2, cy: b.y + b.height / 2 };
  } catch (err) {
    return null;
  }
}

function impUnion(boxes, gap) {
  const parent = boxes.map((_, i) => i);
  const find = i => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  const join = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };
  const near = (a, b) =>
    a.x - gap < b.x + b.w && a.x + a.w + gap > b.x && a.y - gap < b.y + b.h && a.y + a.h + gap > b.y;
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      if (near(boxes[i], boxes[j])) join(i, j);
    }
  }
  const groups = new Map();
  boxes.forEach((box, i) => {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(i);
  });
  return Array.from(groups.values());
}

function impUnionBox(boxes, indices) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  indices.forEach(i => {
    const b = boxes[i];
    x1 = Math.min(x1, b.x);
    y1 = Math.min(y1, b.y);
    x2 = Math.max(x2, b.x + b.w);
    y2 = Math.max(y2, b.y + b.h);
  });
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1, cx: (x1 + x2) / 2, cy: (y1 + y2) / 2 };
}

function impGap(a, b) {
  const dx = Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w), 0);
  const dy = Math.max(a.y - (b.y + b.h), b.y - (a.y + a.h), 0);
  return Math.sqrt(dx * dx + dy * dy);
}

function impKind(nodes) {
  const tags = nodes.map(n => n.tagName.toLowerCase()).filter(t => t !== 'text');
  if (!tags.length) return 'label';
  if (tags.length > 1) return 'cluster of ' + tags.length + ' shapes';
  const tag = tags[0];
  if (tag === 'circle' || tag === 'ellipse') return 'round shape';
  if (tag === 'rect') return 'rectangle';
  if (tag === 'line' || tag === 'polyline') return 'open line';
  if (tag === 'polygon') return 'closed shape';
  const d = nodes[0].getAttribute('d') || '';
  const closed = /z\s*$/i.test(d.trim()) || /z/i.test(d.slice(-3));
  return closed ? 'outlined shape' : 'open curve';
}

function impArticle(word) {
  return /^[aeiou]/i.test(word) ? 'an' : 'a';
}

function impRegion(box, frame) {
  const fx = (box.cx - frame.x) / (frame.w || 1);
  const fy = (box.cy - frame.y) / (frame.h || 1);
  const col = fx < 0.34 ? 'left' : fx > 0.66 ? 'right' : 'middle';
  const row = fy < 0.34 ? 'upper' : fy > 0.66 ? 'lower' : 'middle';
  if (row === 'middle' && col === 'middle') return 'in the centre';
  if (col === 'middle') return 'in the ' + row + ' middle';
  if (row === 'middle') return 'in the middle ' + col;
  return 'in the ' + row + ' ' + col;
}

function impSize(box, median) {
  const area = Math.max(box.w * box.h, 1);
  if (area > median * 2.2) return 'large';
  if (area < median * 0.45) return 'small';
  return 'medium sized';
}

function impHash(text) {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h).toString(36).slice(0, 6);
}

function impBuild(svg, name) {
  const drawables = [];
  const texts = [];
  const walk = node => {
    const tag = (node.tagName || '').toLowerCase();
    if (IMP_SKIP.indexOf(node.tagName) >= 0) return;
    if (tag === 'text') {
      const body = impText(node);
      const box = impBox(node);
      if (body && box) texts.push({ node, body, box });
      return;
    }
    if (IMP_SHAPES.indexOf(tag) >= 0) {
      const box = impBox(node);
      if (box) drawables.push({ node, box });
      return;
    }
    Array.from(node.children || []).forEach(walk);
  };
  walk(svg);

  if (!drawables.length && !texts.length) return null;

  const frame = (() => {
    const all = drawables.map(d => d.box).concat(texts.map(t => t.box));
    return impUnionBox(all.map(b => ({ x: b.x, y: b.y, w: b.w, h: b.h })), all.map((_, i) => i));
  })();
  const diagonal = Math.sqrt(frame.w * frame.w + frame.h * frame.h) || 1;
  const gap = Math.max(diagonal * 0.012, 2);

  const boxes = drawables.map(d => d.box);
  const groups = impUnion(boxes, gap);
  const clusters = groups.map(indices => {
    const box = impUnionBox(boxes, indices);
    return { box, nodes: indices.map(i => drawables[i].node), label: null };
  });

  texts.forEach(t => {
    let best = null;
    let bestGap = Infinity;
    clusters.forEach(c => {
      const d = impGap(t.box, c.box);
      if (d < bestGap) {
        bestGap = d;
        best = c;
      }
    });
    const inside = best && t.box.x >= best.box.x - gap && t.box.x + t.box.w <= best.box.x + best.box.w + gap &&
      t.box.y >= best.box.y - gap && t.box.y + t.box.h <= best.box.y + best.box.h + gap;
    if (best && (inside || bestGap < diagonal * 0.14)) {
      if (!best.label) best.label = t.body;
      else clusters.push({ box: t.box, nodes: [t.node], label: t.body });
    } else {
      clusters.push({ box: t.box, nodes: [t.node], label: t.body });
    }
  });

  const parts = clusters.filter(c => c.nodes.length || c.label);
  if (!parts.length) return null;

  const areas = parts.map(p => Math.max(p.box.w * p.box.h, 1)).sort((a, b) => a - b);
  const median = areas[Math.floor(areas.length / 2)] || 1;

  const ordered = parts.slice().sort((a, b) => {
    const bandA = Math.round(a.box.cy / Math.max(frame.h * 0.12, 1));
    const bandB = Math.round(b.box.cy / Math.max(frame.h * 0.12, 1));
    return bandA === bandB ? a.box.cx - b.box.cx : bandA - bandB;
  });

  const elements = ordered.map((p, i) => {
    const neighbours = ordered
      .filter(other => other !== p)
      .map(other => ({ other, d: impGap(p.box, other.box) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
      .filter(n => n.d < diagonal * 0.28);
    const direction = other => {
      const dx = other.box.cx - p.box.cx;
      const dy = other.box.cy - p.box.cy;
      if (Math.abs(dx) > Math.abs(dy) * 1.4) return dx < 0 ? 'to its left' : 'to its right';
      if (Math.abs(dy) > Math.abs(dx) * 1.4) return dy < 0 ? 'above it' : 'below it';
      return dx < 0 ? 'up and to its left' : 'down and to its right';
    };
    const near = neighbours.map(n => n.other.label || 'a shape ' + direction(n.other));
    const label = p.label || 'An unlabelled shape, ' + impRegion(p.box, frame).replace('in the ', '');
    const shape = impKind(p.nodes.length ? p.nodes : [p.nodes[0]].filter(Boolean));
    const size = impSize(p.box, median);
    const where = impRegion(p.box, frame);
    const shapePhrase = shape === 'label' ? '' : impArticle(size) + ' ' + size + ' ' + shape;
    const sentence = [
      label + '.',
      shapePhrase ? shapePhrase.charAt(0).toUpperCase() + shapePhrase.slice(1) + ', ' + where + '.' : 'At ' + where.replace('in the ', 'the ') + '.',
      near.length ? 'Nearest to it: ' + near.join(' and ') + '.' : '',
      'Description generated from the drawing, not written by a teacher.'
    ].filter(Boolean).join(' ');
    return {
      id: 'imp-' + (i + 1),
      label,
      say: sentence,
      spoken: sentence,
      does: '',
      facts: [],
      relations: near,
      aliases: [],
      parts: shape === 'label'
        ? [['Where', where], ['Nearest', near.join('; ') || 'nothing close']]
        : [['Where', where], ['Shape', shape], ['Size', size], ['Nearest', near.join('; ') || 'nothing close']],
      draw: [],
      nodes: p.nodes.map(n => n.cloneNode(true)),
      box: p.box
    };
  });

  const raw = name ? name.replace(/\.svg$/i, '') : '';
  const pretty = raw.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  const title = pretty ? pretty.charAt(0).toUpperCase() + pretty.slice(1) : 'Imported diagram';
  const inkBox = impUnionBox(parts.map(p => p.box), parts.map((_, i) => i));
  return {
    id: 'imported-' + impHash(title + elements.length + Math.round(frame.w)),
    title: title,
    note: 'Imported from an SVG file. Descriptions are generated from the drawing itself: its labels, its shapes and where they sit.',
    sdg: 'SDG 4: any labelled diagram a teacher already has becomes explorable, without anyone writing the descriptions.',
    teaching: 'Generated from the drawing. It knows where each part is and what it is called, not what the part does.',
    facts: [],
    terms: [],
    generated: true,
    frameBox: { x: inkBox.x, y: inkBox.y, w: inkBox.w, h: inkBox.h },
    base: [],
    parts: elements,
    elements: elements
  };
}

function impFromSvgText(text, name) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, 'image/svg+xml');
  const svg = doc.querySelector('svg');
  if (!svg) return { error: 'That file is not an SVG drawing.' };
  const host = impHost();
  const stage = document.createElementNS(IMP_NS, 'svg');
  stage.setAttribute('width', '1200');
  stage.setAttribute('height', '900');
  const viewBox = svg.getAttribute('viewBox');
  if (viewBox) stage.setAttribute('viewBox', viewBox);
  const inner = svg.cloneNode(true);
  Array.from(inner.children).forEach(child => stage.appendChild(document.importNode(child, true)));
  host.appendChild(stage);
  let diagram = null;
  try {
    diagram = impBuild(stage, name);
  } catch (err) {
    host.removeChild(stage);
    return { error: 'That drawing could not be read: ' + (err && err.message ? err.message : 'unknown reason') + '.' };
  }
  host.removeChild(stage);
  if (!diagram) return { error: 'No labelled shapes were found in that drawing.' };
  return { diagram };
}

async function impFromFile(file) {
  if (!file) return { error: 'No file.' };
  if (!/svg/i.test(file.type) && !/\.svg$/i.test(file.name)) {
    return { error: 'Only SVG files can be read. A photo or a PNG needs text recognition, which this page does not do.' };
  }
  const text = await file.text();
  return impFromSvgText(text, file.name);
}

window.DVImport = { fromSvgText: impFromSvgText, fromFile: impFromFile };
