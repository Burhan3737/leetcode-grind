// The Agent's drawings, part 1: the recorder.
//
// The agent puts a ```draw block in a reply: a few lines of JavaScript that run the real algorithm and call draw.step()
// whenever there is something to see (what it may call: app/draw/guide.js). This function runs that code and records one
// frame per step: plain data that app/draw/ui.js turns into a picture. So every value in a drawing was computed, not typed.
//
// It never runs in the app's page. ui.js puts its source (DrawKit.toString()) into a Worker inside a sandboxed iframe with
// no network and no access to the app. That is why everything it needs is inside this one function. Tests run it in Node.
function DrawKit(source, given, maxSteps) {
  'use strict';
  const MAX = maxSteps || 120;
  const COLORS = ['good', 'bad', 'now', 'done', 'a', 'b'];
  const STOP = { stop: true };
  const out = { title: '', inputs: [], code: [], frames: [], error: '', cut: false };
  const views = [];
  let codeLines = [];

  // ---- values as short text
  const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  function text(v, deep) {
    if (v === null) return 'null';
    if (v === undefined) return '';
    if (typeof v === 'number') {
      if (v === Infinity) return '∞';
      if (v === -Infinity) return '-∞';
      return String(Math.round(v * 100) / 100);
    }
    if (typeof v !== 'object') return String(v);
    if (deep > 2) return '…';
    const d = (deep || 0) + 1;
    if (Array.isArray(v)) return '[' + v.map((x) => text(x, d)).join(', ') + ']';
    if (v instanceof Map) return '{' + [...v].map(([k, x]) => `${text(k, d)}: ${text(x, d)}`).join(', ') + '}';
    if (v instanceof Set) return '{' + [...v].map((x) => text(x, d)).join(', ') + '}';
    if ('val' in v) return text(v.val, d);
    if ('label' in v) return text(v.label, d);
    return '{' + Object.entries(v).map(([k, x]) => `${k}: ${text(x, d)}`).join(', ') + '}';
  }
  const need = (ok, why) => { if (!ok) throw new Error(why); };
  const isNode = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

  // every object (tree node, list node, interval) keeps one id for the whole drawing, so it can move between steps
  const ids = new Map();
  const idOf = (o) => { if (!ids.has(o)) ids.set(o, ids.size + 1); return ids.get(o); };

  // ---- what every view can do. key(x) turns what the caller names (an index, a node, a cell) into the key marks use.
  function view(type, name, data, opts, key, snap, many) {
    const list = many || ((w) => (Array.isArray(w) ? w : [w]));
    const s = { marks: new Map(), notes: new Map(), look: [], at: {}, extra: {}, once: {} };
    const show = typeof opts.show === 'function' ? (x) => clip(text(opts.show(x)), 24) : (x) => clip(text(x), 24);
    const me = {
      data,
      set(v) { me.data = v; return api; },
      freeze() {
        const look = s.look.filter((k) => k !== null);
        const f = {
          type, id: v.id, name: String(name === undefined ? '' : name),
          marks: Object.fromEntries(s.marks), notes: Object.fromEntries(s.notes), look,
          ...s.extra, ...s.once, ...snap(me.data, s, show),
        };
        s.look = [];
        s.once = {};
        return f;
      },
    };
    const v = { id: views.length, me };
    const api = {
      set: me.set,                                                   // show another value from now on (after "x = other")
      at(p) { s.at = p || {}; return api; },                         // named pointers: replaces the earlier ones
      mark(which, color) {                                           // stays until changed or cleared
        for (const w of list(which)) {
          const k = key(w, me.data);
          if (k === null) continue;
          if (color === null || color === '') s.marks.delete(k);
          else s.marks.set(k, COLORS.includes(color) ? color : 'good');
        }
        return api;
      },
      look(which) { s.look = list(which).map((w) => key(w, me.data)); return api; },   // outlined in the next step only
      note(which, t) {
        const k = key(which, me.data);
        if (k !== null) { if (t === null || t === undefined || t === '') s.notes.delete(k); else s.notes.set(k, clip(text(t), 24)); }
        return api;
      },
      clear() { s.marks.clear(); s.look = []; s.extra = {}; return api; },
    };
    views.push(v);
    return { api, s };
  }
  const byIndex = (i) => (Number.isInteger(i) ? i : null);
  const pointers = (at) => Object.entries(at).filter(([, i]) => Number.isInteger(i)).map(([n, i]) => [n, i]);
  const items = (d) => (typeof d === 'string' ? [...d] : Array.from(d || []));

  // ---- the views
  function row(type, name, data, opts) {
    const { api, s } = view(type, name, data, opts || {}, byIndex, (d, st, show) => {
      const list = items(d);
      const f = { cells: list.map(show), at: pointers(st.at) };
      if (type === 'bars') {
        f.h = list.map((x) => Math.max(0, Number(x) || 0));
        if (st.pool) f.water = items(st.pool).map((x) => Math.max(0, Number(x) || 0));
      }
      return f;
    });
    api.window = (l, r, label) => {                                  // the band around cells l..r; no arguments: no band
      if (l === undefined || l === null) delete s.extra.win; else s.extra.win = [l, r, label === undefined ? '' : clip(text(label), 30)];
      return api;
    };
    if (type === 'bars') {
      const box = (kind) => (l, r, h, label) => {
        if (l === undefined || l === null) delete s.extra.area; else s.extra.area = [l, r, Number(h) || 0, label === undefined ? '' : clip(text(label), 24), kind];
        return api;
      };
      api.area = box('between');                                     // from the line l to the line r (container with water)
      api.rect = box('over');                                        // over the whole bars l..r (rectangle in a histogram)
      api.water = (list) => { s.pool = list; return api; };          // water standing on each bar
    }
    return api;
  }

  function pile(type, name, data, opts) {                            // stack, queue, heap
    let before = [];
    let off = 0;
    return view(type, name, data, opts || {}, byIndex, (d, st, show) => {
      const cells = items(d).map(show);
      if (type === 'queue' && before.length) {                       // what left at the front: the rest keep their identity
        const k = cells.length ? before.indexOf(cells[0]) : before.length;
        if (k > 0) off += k;
      }
      before = cells;
      return { cells, off, at: pointers(st.at) };
    }).api;
  }

  function map(name, data, opts) {
    const o = opts || {};
    return view('map', name, data, o, (k) => text(k), (d, st, show) => {
      const isSet = d instanceof Set || Array.isArray(d);
      const rows = isSet ? [...d].map((k) => [text(k), '']) : (d instanceof Map ? [...d] : Object.entries(d || {})).map(([k, x]) => [text(k), show(x)]);
      return { set: isSet, rows, labels: [String(o.key || ''), String(o.value || '')] };
    }).api;
  }

  function grid(name, data, opts) {
    const o = opts || {};
    const { api, s } = view('grid', name, data, o, (c) => (Array.isArray(c) ? `${c[0]},${c[1]}` : null), (d, st, show) => ({
      rows: Array.from(d || []).map((r) => items(r).map(show)),
      rl: o.rows ? items(o.rows).map((x) => clip(text(x), 14)) : null,
      cl: o.cols ? items(o.cols).map((x) => clip(text(x), 14)) : null,
      at: Object.entries(st.at).filter(([, c]) => Array.isArray(c)).map(([n, c]) => [n, c[0], c[1]]),
    }), (w) => (Array.isArray(w) && Array.isArray(w[0]) ? w : [w]));
    api.from = (cells, to) => {                                      // arrows into a cell, for the next step only
      const list = Array.isArray(cells) && Array.isArray(cells[0]) ? cells : [cells];
      s.once.arrows = list.filter((c) => Array.isArray(c) && Array.isArray(to)).map((c) => [c[0], c[1], to[0], to[1]]);
      return api;
    };
    return api;
  }

  // trees: { val, left, right } or { val, children: [...] }. A node may be named by the node itself or by a unique value.
  function walk(root, visit) {
    const seen = new Set();
    const go = (n, parent, depth) => {
      if (!isNode(n) || seen.has(n) || seen.size > 200) return;
      seen.add(n);
      const many = Array.isArray(n.children);
      const kids = many ? n.children.filter(isNode) : [];
      if (!many) go(n.left, n, depth + 1);
      visit(n, parent, depth, kids);
      if (!many) go(n.right, n, depth + 1);
      for (const k of kids) go(k, n, depth + 1);
    };
    go(root, null, 0);
  }
  function nodeKey(x, collect) {
    if (x === null || x === undefined) return null;
    if (isNode(x)) return idOf(x);
    const hits = collect().filter((n) => text(n) === text(x));
    return hits.length === 1 ? idOf(hits[0]) : null;
  }
  function tree(name, data, opts) {
    const all = (root) => { const l = []; walk(root, (n) => l.push(n)); return l; };
    return view('tree', name, data, opts || {}, (x, d) => nodeKey(x, () => all(d)), (root, st, show) => {
      const nodes = [];
      let slot = 0;
      const place = new Map();
      walk(root, (n, parent, depth, kids) => {
        const e = { id: idOf(n), t: show(n), parent: parent ? idOf(parent) : 0, y: depth, x: 0 };
        if (!kids.length) e.x = slot++;
        place.set(n, e);
        nodes.push(e);
      });
      const centre = (n) => {                                        // a parent of many children sits above their middle
        const e = place.get(n);
        if (Array.isArray(n.children)) {
          const kids = n.children.filter((k) => isNode(k) && place.has(k));
          kids.forEach(centre);
          if (kids.length) e.x = (place.get(kids[0]).x + place.get(kids[kids.length - 1]).x) / 2;
        } else { if (place.has(n.left)) centre(n.left); if (place.has(n.right)) centre(n.right); }
      };
      if (isNode(root)) centre(root);
      return { nodes, at: Object.entries(st.at).filter(([, n]) => isNode(n)).map(([k, n]) => [k, idOf(n)]) };
    }).api;
  }
  function treeFrom(list) {                                          // LeetCode's level order: [3, 9, 20, null, null, 15, 7]
    const a = Array.from(list || []);
    if (!a.length || a[0] === null) return null;
    const mk = (v) => ({ val: v, left: null, right: null });
    const root = mk(a[0]);
    const q = [root];
    let i = 1;
    while (q.length && i < a.length) {
      const n = q.shift();
      for (const side of ['left', 'right']) {
        if (i < a.length) { if (a[i] !== null && a[i] !== undefined) { n[side] = mk(a[i]); q.push(n[side]); } i++; }
      }
    }
    return root;
  }

  // linked lists: nodes keep the place where they were first seen, so changing .next visibly turns an arrow around.
  // Several heads ([a, b]) get one row each. { live: true } puts the nodes in the order of the chain instead.
  function list(name, data, opts) {
    const o = opts || {};
    const seat = new Map();                                          // node -> [row, col]
    const cols = [];
    const seatChain = (n, r) => {
      const run = new Set();
      while (isNode(n) && !seat.has(n) && !run.has(n) && seat.size < 60) {
        run.add(n);
        cols[r] = cols[r] || 0;
        seat.set(n, [r, cols[r]++]);
        n = n.next;
      }
    };
    const heads = (d) => (Array.isArray(d) ? d : [d]);
    const arrange = (d, at) => {
      if (o.live) { seat.clear(); cols.length = 0; }
      heads(d).forEach((h, r) => seatChain(h, r));
      const last = Math.max(1, heads(d).length);
      for (const n of Object.values(at)) if (isNode(n) && !seat.has(n)) seatChain(n, last);
    };
    const made = view('list', name, data, o, (x, d) => { arrange(d, {}); return nodeKey(x, () => [...seat.keys()]); }, (d, st, show) => {
      arrange(d, st.at);
      const nodes = [...seat].map(([n, [r, c]]) => ({ id: idOf(n), t: show(n), r, c, next: isNode(n.next) ? idOf(n.next) : 0 }));
      return {
        nodes, both: !!o.both,
        at: Object.entries(st.at).filter(([, n]) => isNode(n)).map(([k, n]) => [k, idOf(n)]),
        nil: Object.entries(st.at).filter(([, n]) => n === null).map(([k]) => k),
      };
    });
    arrange(data, {});                                               // seats are given before the algorithm moves anything
    return made.api;
  }
  function listFrom(values, cycleAt) {                               // [1, 2, 3] -> nodes; cycleAt: the tail points back to it
    const nodes = Array.from(values || []).map((v) => ({ val: v, next: null }));
    nodes.forEach((n, i) => { n.next = nodes[i + 1] || null; });
    if (Number.isInteger(cycleAt) && nodes[cycleAt]) nodes[nodes.length - 1].next = nodes[cycleAt];
    return nodes[0] || null;
  }

  // graphs and box diagrams: [[from, to, label?], ...] or { from: [to, [to, label], ...] }
  function edgesOf(d) {
    if (Array.isArray(d)) return d.filter(Array.isArray).map((e) => [text(e[0]), text(e[1]), e[2] === undefined ? '' : clip(text(e[2]), 24)]);
    const list = [];
    for (const [a, tos] of d instanceof Map ? d : Object.entries(d || {})) {
      for (const t of tos || []) list.push(Array.isArray(t) ? [text(a), text(t[0]), clip(text(t[1]), 24)] : [text(a), text(t), '']);
    }
    return list;
  }
  function graph(type, name, data, opts) {
    const o = opts || {};
    const directed = o.directed === undefined ? type === 'boxes' : !!o.directed;
    const keys = (d) => {
      const all = o.nodes ? items(o.nodes).map((x) => text(x)) : [];
      if (d && !Array.isArray(d)) for (const k of d instanceof Map ? d.keys() : Object.keys(d)) all.push(text(k));
      for (const [a, b] of edgesOf(d)) all.push(a, b);
      return [...new Set(all)];
    };
    const edgeKey = (a, b) => (directed ? `${text(a)}>${text(b)}` : [text(a), text(b)].sort().join('>'));
    const { api, s } = view(type, name, data, o, (x) => text(x), (d, st) => {
      const done = new Set();
      const edges = [];
      for (const [a, b, t] of edgesOf(d)) {                          // an undirected edge listed both ways is one line
        const k = edgeKey(a, b);
        if (done.has(k)) continue;
        done.add(k);
        edges.push([a, b, t, (st.lines && st.lines.get(k)) || '']);
      }
      return {
        directed, nodes: keys(d), edges, pos: o.at || null,
        at: Object.entries(st.at).filter(([, n]) => n !== null && n !== undefined).map(([k, n]) => [k, text(n)]),
      };
    });
    s.lines = new Map();
    api.edge = (a, b, color) => { s.lines.set(edgeKey(a, b), COLORS.includes(color) ? color : 'good'); return api; };
    const clear = api.clear;
    api.clear = () => { s.lines.clear(); return clear(); };
    return api;
  }

  function intervals(name, data, opts) {
    const { api, s } = view('intervals', name, data, opts || {}, byIndex, (d) => ({
      rows: Array.from(d || []).filter(Array.isArray).map((x) => [idOf(x), Number(x[0]) || 0, Number(x[1]) || 0, x[2] === undefined ? '' : clip(text(x[2]), 20)]),
    }));
    api.line = (x, label) => { if (x === null || x === undefined) delete s.extra.line; else s.extra.line = [Number(x) || 0, label === undefined ? '' : clip(text(label), 20)]; return api; };
    return api;
  }

  // anything else: shapes on a sheet that is 100 wide, y grows down
  function sketch(name) {
    const shapes = [];
    const { api } = view('sketch', name, shapes, {}, () => null, (d) => ({ shapes: d.slice() }));
    const n = (x) => Number(x) || 0;
    const add = (kind, nums, t, color) => { shapes.push([kind, nums.map(n), t === undefined || t === null ? '' : clip(text(t), 60), COLORS.includes(color) ? color : '']); return api; };
    api.box = (x, y, w, h, t, color) => add('box', [x, y, w, h], t, color);
    api.circle = (x, y, r, t, color) => add('circle', [x, y, r], t, color);
    api.line = (x1, y1, x2, y2, t, color) => add('line', [x1, y1, x2, y2], t, color);
    api.arrow = (x1, y1, x2, y2, t, color) => add('arrow', [x1, y1, x2, y2], t, color);
    api.text = (x, y, t, color) => add('text', [x, y], t, color);
    api.clear = () => { shapes.length = 0; return api; };
    return api;
  }

  // ---- steps, inputs, code
  function lineAt(where) {
    if (Number.isInteger(where)) return where >= 1 && where <= codeLines.length ? where - 1 : -1;
    if (typeof where === 'string' && where.trim()) return codeLines.findIndex((l) => l.includes(where.trim()));
    return -1;
  }
  function step(say, vars, where) {
    if (out.frames.length >= MAX) { out.cut = true; throw STOP; }
    out.frames.push({
      say: clip(text(say), 400),
      vars: Object.entries(isNode(vars) ? vars : {}).map(([k, v]) => [k, clip(text(v), 60)]),
      line: lineAt(where),
      views: views.map((v) => v.me.freeze()),
    });
  }
  function input(name, value) {
    const n = String(name);
    const changed = given && Object.prototype.hasOwnProperty.call(given, n);
    const v = changed ? given[n] : value;
    out.inputs.push({ name: n, value: JSON.stringify(v) });
    return JSON.parse(JSON.stringify(v));                            // a copy: the algorithm may change it
  }

  const draw = {
    title(t) { out.title = clip(text(t), 100); },
    input, step,
    code(t) { codeLines = String(t).replace(/^\s*\n|\s+$/g, '').split('\n').slice(0, 40); out.code = codeLines.map((l) => clip(l, 120)); },
    array: (n, d, o) => row('array', n, d, o),
    bars: (n, d, o) => row('bars', n, d, o),
    stack: (n, d, o) => pile('stack', n, d, o),
    queue: (n, d, o) => pile('queue', n, d, o),
    heap: (n, d, o) => pile('heap', n, d, o),
    map, set: map, grid, tree, treeFrom, list, listFrom, intervals, sketch,
    graph: (n, d, o) => graph('graph', n, d, o),
    boxes: (n, d, o) => graph('boxes', n, d, o),
  };

  try {
    need(String(source || '').trim(), 'the drawing is empty');
    // the inner function lets the code use any variable name except "draw"
    new Function('draw', `"use strict"; return (function () {\n${source}\n})();`)(draw);
    if (!out.frames.length) { need(views.length, 'nothing was drawn'); step(''); }
  } catch (e) {
    if (e !== STOP) out.error = String((e && e.message) || e).slice(0, 300);
  }
  return out;
}

if (typeof module !== 'undefined') module.exports = { DrawKit };
