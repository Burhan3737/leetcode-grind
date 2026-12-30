// The Agent's drawings, part 2: from recorded frames (app/draw/kit.js) to a picture you can step through in the chat.
//
//   picture code  frames -> SVG pieces with a key and a place. Everything from the drawing is escaped or turned into a number.
//   sandbox       the agent's code runs in a Worker inside a sandboxed iframe: no network, no access to this page, 3 s limit
//   player        Back / Next / Play, the code with its current line, the variables, and your own input values
//
// The page calls Draw.slot(code, open) while it renders a reply and Draw.mount(root, ...) afterwards.
(() => {
'use strict';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (x) => (Number.isFinite(Number(x)) ? Math.round(Number(x) * 100) / 100 : 0);
const COLORS = ['good', 'bad', 'now', 'done', 'a', 'b'];
const color = (c) => (COLORS.includes(c) ? c : '');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const most = (list, f, from = 0) => list.reduce((m, x) => Math.max(m, f(x)), from);
const arr = (x) => (Array.isArray(x) ? x : []);
const wide = (s, px = 8.4) => String(s ?? '').length * px;            // the letters in a drawing are monospaced

// ============================================================ picture pieces
// { k: key, z: 0 behind | 1 | 2 in front, x, y, html, v: the value it shows (a change makes it blink) }
const piece = (k, z, x, y, html, v = '') => ({ k, z, x: num(x), y: num(y), html, v: String(v) });
const words = (t, x, y, cls = '', anchor = 'middle') => `<text x="${num(x)}" y="${num(y)}" text-anchor="${anchor}" class="${cls}">${esc(t)}</text>`;
const cell = (t, w, h, cls) => `<rect class="c ${cls}" width="${num(w)}" height="${num(h)}" rx="4"/>${words(t, w / 2, h / 2 + 5, 'v ' + cls)}`;
const state = (v, k) => `${color((v.marks || {})[k])}${arr(v.look).map(String).includes(String(k)) ? ' look' : ''}`;
const tone = (m, name) => 'p' + (Math.max(0, m.names.indexOf(name)) % 4);
const empty = (w, h) => piece('empty', 0, 0, 0, `<rect class="hole" x="1" y="1" width="${w - 2}" height="${h - 2}" rx="4"/>${words('empty', w / 2, h / 2 + 4, 's')}`);

// names under their cells: a small arrow and the name; names on the same cell go below each other
function pointersBelow(at, m, xOf, y) {
  const used = {};
  return arr(at).map(([name, i]) => {
    const level = used[i] = (used[i] ?? -1) + 1;
    const tip = level ? '' : '<path d="M0 0 L5 8 H-5 Z"/>';
    return piece('p:' + name, 2, xOf(num(i)), y, `<g class="ptr ${tone(m, name)}">${tip}${words(name, 0, 21 + level * 15)}</g>`);
  });
}
const levels = (vs) => most(vs, (v) => { const n = {}; for (const [, i] of arr(v.at)) n[i] = (n[i] || 0) + 1; return Math.max(0, ...Object.values(n)); });

// ---- one function per kind: measure all steps first (vs), then draw one (v), so nothing jumps between steps
const KINDS = {
  array(vs, m) {
    const cw = clamp(Math.max(most(vs, (v) => most(arr(v.cells), (t) => wide(t))) + 18, most(vs, (v) => most(Object.values(v.notes || {}), (t) => wide(t, 6.8))) + 8), 38, 220);
    const h = 38;
    const left = 6 + (vs.some((v) => arr(v.at).some(([, i]) => i < 0)) ? cw : 0);
    const top = vs.some((v) => v.win && v.win[2]) ? 24 : 7;
    const n = Math.max(1, most(vs, (v) => arr(v.cells).length));
    const right = vs.some((v) => arr(v.at).some(([, i]) => i >= arr(v.cells).length)) ? cw : 0;
    const noted = vs.some((v) => Object.keys(v.notes || {}).length);
    const under = top + h + (noted ? 33 : 18);
    const lv = levels(vs);
    return {
      w: left + n * cw + right + 6, h: under + (lv ? 12 + lv * 15 : 0),
      draw(v) {
        const cells = arr(v.cells);
        const out = [];
        if (!cells.length) out.push(empty(left + cw, h));
        if (v.win) {
          const l = num(v.win[0]), r = num(v.win[1]);
          if (r >= l) out.push(piece('win', 0, left + l * cw - 5, top - 5, `<rect class="win" width="${(r - l + 1) * cw + 10}" height="${h + 10}" rx="7"/>${words(v.win[2], 2, -6, 's strong', 'start')}`));
        }
        cells.forEach((t, i) => {
          out.push(piece('c' + i, 1, left + i * cw + 1, top, cell(t, cw - 2, h, state(v, i)) + words(i, (cw - 2) / 2, h + 14, 's'), t));
          if ((v.notes || {})[i]) out.push(piece('n' + i, 1, left + i * cw + cw / 2, top + h + 28, words(v.notes[i], 0, 0, 's strong'), v.notes[i]));
        });
        return out.concat(pointersBelow(v.at, m, (i) => left + clamp(i, -1, cells.length) * cw + cw / 2, under));
      },
    };
  },

  bars(vs, m) {
    const cw = clamp(most(vs, (v) => most(arr(v.cells), (t) => wide(t))) + 12, 32, 90);
    const tall = Math.max(1, most(vs, (v) => Math.max(most(arr(v.h), num), v.area ? num(v.area[2]) : 0, most(arr(v.water), (w) => w))));
    const unit = Math.min(26, 150 / tall);
    const top = 22;
    const base = top + tall * unit;
    const n = Math.max(1, most(vs, (v) => arr(v.cells).length));
    const lv = levels(vs);
    const left = 4;
    const under = base + 20;
    return {
      w: left * 2 + n * cw, h: under + (lv ? 12 + lv * 15 : 0),
      draw(v) {
        const out = [piece('floor', 0, 0, base, `<path class="axis" d="M0 0 H${left * 2 + n * cw}"/>`)];
        arr(v.h).forEach((x, i) => {
          const hh = Math.max(1.5, num(x) * unit);
          out.push(piece('c' + i, 1, left + i * cw + 3, base - hh, `<rect class="c pillar ${state(v, i)}" width="${cw - 6}" height="${num(hh)}"/>${words(arr(v.cells)[i], (cw - 6) / 2, -5, 'v small')}${words(i, (cw - 6) / 2, hh + 14, 's')}`, x));
          const w = num(arr(v.water)[i]) * unit;
          if (w > 0) out.push(piece('w' + i, 0, left + i * cw, base - hh - w, `<rect class="water" width="${cw}" height="${num(w)}"/>`, w));
        });
        if (v.area) {
          const [l, r, x] = v.area.map(num);
          const over = v.area[4] === 'over';
          const from = left + l * cw + (over ? 0 : cw / 2), to = left + r * cw + (over ? cw : cw / 2);
          if (to > from) out.push(piece('area', 2, from, base - x * unit, `<rect class="area" width="${num(to - from)}" height="${num(x * unit)}"/>${words(v.area[3], (to - from) / 2, x * unit / 2 + 5, 'v small')}`, v.area.join()));
        }
        return out.concat(pointersBelow(v.at, m, (i) => left + clamp(i, 0, n - 1) * cw + cw / 2, under));
      },
    };
  },

  map(vs) {
    const labelled = vs.some((v) => arr(v.labels).some(Boolean));
    const left = labelled ? most(vs, (v) => most(arr(v.labels), (t) => wide(t, 6.6))) + 12 : 1;
    const setOnly = vs.every((v) => v.set);
    const size = (r) => clamp(Math.max(wide(r[0]), wide(r[1])) + 16, 36, 260);
    const rowH = (setOnly ? 30 : 58) + 10;
    const LIMIT = 620;
    const lay = (v) => {
      let x = left, y = 0, w = left + 60;
      const spots = arr(v.rows).map((r) => {
        const s = size(r);
        if (x + s > LIMIT && x > left) { x = left; y += rowH; }
        const spot = [x, y, s];
        x += s + 6;
        w = Math.max(w, x);
        return spot;
      });
      return { spots, w, h: y + rowH - 8 };
    };
    return {
      w: most(vs, (v) => lay(v).w), h: most(vs, (v) => lay(v).h),
      draw(v) {
        const { spots } = lay(v);
        const out = [];
        if (!spots.length) out.push(piece('empty', 0, left, 0, empty(60, rowH - 10).html));
        if (labelled) arr(v.labels).slice(0, setOnly ? 1 : 2).forEach((t, i) => out.push(piece('l' + i, 1, left - 8, i * 29 + 19, words(t, 0, 0, 's', 'end'))));
        arr(v.rows).forEach((r, i) => {
          const [x, y, s] = spots[i];
          const st = state(v, r[0]);
          const html = v.set ? cell(r[0], s, 29, st)
            : `<rect class="c key ${st}" width="${s}" height="58" rx="4"/><rect class="c ${st}" y="29" width="${s}" height="29" rx="4"/>${words(r[0], s / 2, 20, 'v')}${words(r[1], s / 2, 49, 'v')}`;
          out.push(piece('k:' + r[0], 1, x, y, html, r[1]));
        });
        return out;
      },
    };
  },

  stack(vs) {                                                        // grows upwards, like a pile
    const cw = clamp(most(vs, (v) => most(arr(v.cells), (t) => wide(t))) + 24, 64, 240);
    const n = Math.max(1, most(vs, (v) => arr(v.cells).length));
    const rh = 29;
    const h = n * rh + 8;
    return {
      w: cw + 58, h,
      draw(v) {
        const cells = arr(v.cells);
        const out = [piece('box', 0, 1, 0, `<path class="axis" d="M0 0 V${h - 2} H${cw + 6} V0"/>`)];
        cells.forEach((t, i) => out.push(piece('c' + i, 1, 4, h - 5 - (i + 1) * rh, cell(t, cw, rh - 2, state(v, i)), t)));
        if (cells.length) out.push(piece('top', 2, cw + 12, h - 5 - cells.length * rh + 18, words('← top', 0, 0, 's strong', 'start')));
        else out.push(piece('empty', 0, cw / 2 + 4, h - 14, words('empty', 0, 0, 's')));
        return out;
      },
    };
  },

  queue(vs, m) {
    const cw = clamp(most(vs, (v) => most(arr(v.cells), (t) => wide(t))) + 18, 38, 220);
    const n = Math.max(1, most(vs, (v) => arr(v.cells).length));
    const lv = levels(vs);
    return {
      w: Math.max(n * cw + 6, 110), h: 60 + (lv ? 12 + lv * 15 : 0),
      draw(v) {
        const cells = arr(v.cells);
        const out = [piece('box', 0, 0, 1, `<path class="axis" d="M0 0 H${n * cw + 6} M0 41 H${n * cw + 6}"/>`)];
        cells.forEach((t, i) => out.push(piece('c' + (num(v.off) + i), 1, 4 + i * cw, 4, cell(t, cw - 2, 35, state(v, i)), t)));
        if (cells.length) out.push(piece('front', 1, 4 + cw / 2, 56, words(cells.length === 1 ? 'front = back' : 'front', cells.length === 1 ? 12 : 0, 0, 's strong')));
        if (cells.length > 1) out.push(piece('back', 1, 4 + (cells.length - 0.5) * cw, 56, words('back', 0, 0, 's strong')));
        if (!cells.length) out.push(piece('empty', 0, 40, 26, words('empty', 0, 0, 's')));
        return out.concat(pointersBelow(v.at, m, (i) => 4 + (i + 0.5) * cw, 60));
      },
    };
  },

  heap(vs) {                                                         // the same numbers twice: as a tree and as the array it is
    const cw = clamp(most(vs, (v) => most(arr(v.cells), (t) => wide(t))) + 16, 36, 130);
    const n = Math.max(1, most(vs, (v) => arr(v.cells).length));
    const depth = Math.floor(Math.log2(n));
    const w = Math.max(n * cw, 2 ** depth * (cw + 8), 90) + 4;
    const spot = (i) => { const d = Math.floor(Math.log2(i + 1)); const c = 2 ** d; return [((i - c + 1) + 0.5) * (w / c), 18 + d * 52]; };
    const y0 = depth * 52 + 50;
    return {
      w, h: y0 + 50,
      draw(v) {
        const out = [];
        const cells = arr(v.cells);
        cells.forEach((t, i) => {
          const [x, y] = spot(i);
          if (i) { const [px, py] = spot((i - 1) >> 1); out.push(piece('e' + i, 0, 0, 0, `<path class="edge" d="M${num(px)} ${num(py)} L${num(x)} ${num(y)}"/>`)); }
          const s = Math.max(34, wide(t) + 14);
          out.push(piece('t' + i, 1, x - s / 2, y - 16, `<rect class="c ${state(v, i)}" width="${s}" height="32" rx="16"/>${words(t, s / 2, 21, 'v')}`, t));
          out.push(piece('c' + i, 1, 2 + i * cw, y0, cell(t, cw - 2, 30, state(v, i)) + words(i, cw / 2 - 1, 43, 's'), t));
        });
        if (!cells.length) out.push(empty(90, 34));
        return out;
      },
    };
  },

  grid(vs, m) {
    const cw = clamp(most(vs, (v) => Math.max(most(arr(v.rows), (r) => most(arr(r), (t) => wide(t))), most(arr(v.cl), (t) => wide(t, 6.8)))) + 14, 36, 130);
    const pinned = vs.some((v) => arr(v.at).length);
    const h = pinned ? 42 : 36;
    const left = most(vs, (v) => (v.rl ? most(v.rl, (t) => wide(t, 6.8)) : 12)) + 12;
    const top = 20;
    const R = most(vs, (v) => arr(v.rows).length), C = most(vs, (v) => most(arr(v.rows), (r) => arr(r).length));
    const mid = (r, c) => [left + (num(c) + 0.5) * cw, top + (num(r) + 0.5) * h];
    return {
      w: left + C * cw + 4, h: top + R * h + 4,
      draw(v) {
        const out = [];
        const rows = arr(v.rows);
        for (let c = 0; c < most(rows, (r) => arr(r).length); c++) out.push(piece('cl' + c, 1, left + (c + 0.5) * cw, 13, words(v.cl ? v.cl[c] ?? '' : c, 0, 0, v.cl ? 's strong' : 's')));
        rows.forEach((row, r) => {
          out.push(piece('rl' + r, 1, left - 7, top + (r + 0.5) * h + 4, words(v.rl ? v.rl[r] ?? '' : r, 0, 0, v.rl ? 's strong' : 's', 'end')));
          arr(row).forEach((t, c) => out.push(piece(`c${r},${c}`, 1, left + c * cw + 1, top + r * h + 1, `<rect class="c ${state(v, `${r},${c}`)}" width="${cw - 2}" height="${h - 2}" rx="3"/>${words(t, cw / 2 - 1, h / 2 + (pinned ? 9 : 4), 'v')}`, t)));
        });
        arr(v.arrows).forEach(([r1, c1, r2, c2], i) => {
          const [x1, y1] = mid(r1, c1), [x2, y2] = mid(r2, c2);
          const d = Math.hypot(x2 - x1, y2 - y1) || 1;
          const a = 12 / d, b = 15 / d;
          out.push(piece(`ar${i}`, 2, 0, 0, arrow(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x2 - (x2 - x1) * b, y2 - (y2 - y1) * b, 'strong')));
        });
        arr(v.at).forEach(([name, r, c]) => out.push(piece('p:' + name, 2, left + num(c) * cw + 1, top + num(r) * h + 1, `<g class="ptr ${tone(m, name)}"><rect class="ring" width="${cw - 2}" height="${h - 2}" rx="3"/>${words(name, 4, 12, 'tiny', 'start')}</g>`)));
        return out;
      },
    };
  },

  tree(vs, m) {
    const size = (t) => Math.max(36, wide(t) + 16);
    const noteW = most(vs, (v) => most(Object.values(v.notes || {}), (t) => wide(t, 6.8)));
    const slot = Math.max(most(vs, (v) => most(arr(v.nodes), (n) => size(n.t))) * 0.86 + 8, noteW * 0.7 + 8, 44);
    const noted = noteW > 0;
    const pinned = vs.some((v) => arr(v.at).length);
    const top = pinned ? 40 : 20;
    const gap = 54 + (noted ? 14 : 0) + (pinned ? 14 : 0);
    const X = most(vs, (v) => most(arr(v.nodes), (n) => num(n.x))), Y = most(vs, (v) => most(arr(v.nodes), (n) => num(n.y)));
    const at = (n) => [slot / 2 + 8 + num(n.x) * slot, top + num(n.y) * gap];
    return {
      w: Math.max((X + 1) * slot + 16, 90), h: top + Y * gap + 20 + (noted ? 16 : 0),
      draw(v) {
        const out = [];
        const by = new Map(arr(v.nodes).map((n) => [n.id, n]));
        if (!by.size) out.push(empty(90, 34));
        for (const n of by.values()) {
          const [x, y] = at(n);
          const p = by.get(n.parent);
          if (p) { const [px, py] = at(p); out.push(piece('e' + n.id, 0, 0, 0, `<path class="edge" d="M${num(px)} ${num(py)} L${num(x)} ${num(y)}"/>`)); }
          const s = size(n.t);
          out.push(piece('t' + n.id, 1, x - s / 2, y - 17, `<rect class="c ${state(v, n.id)}" width="${s}" height="34" rx="17"/>${words(n.t, s / 2, 22, 'v')}`, n.t));
          const note = (v.notes || {})[n.id];
          if (note) out.push(piece('n' + n.id, 2, x, y + 30, words(note, 0, 0, 's strong halo'), note));
        }
        const used = {};
        for (const [name, id] of arr(v.at)) {
          const n = by.get(id);
          if (!n) continue;
          const [x, y] = at(n);
          const lv = used[id] = (used[id] ?? -1) + 1;
          out.push(piece('p:' + name, 2, x, y - 20, `<g class="ptr ${tone(m, name)}">${lv ? '' : '<path d="M0 0 L5 -7 H-5 Z"/>'}${words(name, lv ? lv * 34 : 0, -10, 'halo')}</g>`));
        }
        return out;
      },
    };
  },

  list(vs, m) {
    const nw = clamp(most(vs, (v) => most(arr(v.nodes), (n) => wide(n.t))) + 20, 42, 150);
    const step = nw + 44, h = 36;
    const R = most(vs, (v) => most(arr(v.nodes), (n) => num(n.r))), C = most(vs, (v) => most(arr(v.nodes), (n) => num(n.c)));
    const lv = levels(vs);
    const arch = vs.some((v) => { const by = new Map(arr(v.nodes).map((n) => [n.id, n])); return arr(v.nodes).some((n) => { const t = by.get(n.next); return t && t.r === n.r && t.c > n.c + 1; }); });
    const dip = vs.some((v) => { const by = new Map(arr(v.nodes).map((n) => [n.id, n])); return arr(v.nodes).some((n) => { const t = by.get(n.next); return t && t.r === n.r && t.c <= n.c; }); });
    const top = arch ? 34 : 6;
    const under = h + (dip ? 28 : 6);
    const rowH = under + (lv ? 14 + lv * 15 : 10) + (arch && R ? 30 : 0);
    const nils = most(vs, (v) => arr(v.nil).length);
    const at = (n) => [4 + num(n.c) * step, top + num(n.r) * rowH];
    const foot = top + (R + 1) * rowH;
    return {
      w: 4 + (C + 1) * step + 6, h: foot + (nils ? 16 : 0),
      draw(v) {
        const out = [];
        const by = new Map(arr(v.nodes).map((n) => [n.id, n]));
        if (!by.size) out.push(empty(90, 34));
        for (const n of by.values()) {
          const [x, y] = at(n);
          out.push(piece('t' + n.id, 1, x, y, cell(n.t, nw, h, state(v, n.id)), n.t));
          const to = by.get(n.next);
          let link;
          if (!to) link = by.size && [...by.values()].some((o) => o.r === n.r && o.c === n.c + 1)
            ? words('→ null', x + nw + 3, y - 3 + h / 2, 's strong', 'start')
            : arrow(x + nw, y + h / 2, x + nw + 16, y + h / 2) + words('null', x + nw + 18, y + h / 2 + 4, 's', 'start');
          else {
            const [tx, ty] = at(to);
            if (to.r !== n.r) link = arrow(x + nw / 2 + 8, y + (ty > y ? h : 0), tx + nw / 2 - 8, ty + (ty > y ? -1 : h + 1), 'strong');
            else if (to.c === n.c + 1) link = arrow(x + nw, y + h / 2, tx - 1, ty + h / 2) + (v.both ? arrow(tx, ty + h / 2 + 8, x + nw + 1, y + h / 2 + 8) : '');
            else if (to.c === n.c - 1) link = arrow(x, y + h - 7, tx + nw + 1, ty + h - 7, 'strong');
            else if (to.c > n.c) link = bend(x + nw / 2 + 6, y, tx + nw / 2 - 6, ty - 1, -30);
            else link = bend(x + nw / 2 - 6, y + h, tx + nw / 2 + 6, ty + h + 1, 30, 'strong');
          }
          out.push(piece('e' + n.id, 0, 0, 0, link, String(n.next)));
        }
        const used = {};
        for (const [name, id] of arr(v.at)) {
          const n = by.get(id);
          if (!n) continue;
          const [x, y] = at(n);
          const l = used[id] = (used[id] ?? -1) + 1;
          out.push(piece('p:' + name, 2, x + nw / 2, y + under, `<g class="ptr ${tone(m, name)}">${l ? '' : '<path d="M0 0 L5 8 H-5 Z"/>'}${words(name, 0, 21 + l * 15, 'halo')}</g>`));
        }
        arr(v.nil).forEach((name, i) => out.push(piece('p:' + name, 2, 4 + i * 110, foot + 10, `<g class="ptr ${tone(m, name)}">${words(`${name} = null`, 0, 0, '', 'start')}</g>`)));
        return out;
      },
    };
  },

  graph(vs, m) { return network(vs, m, false); },
  boxes(vs, m) { return network(vs, m, true); },

  intervals(vs) {
    const all = vs.flatMap((v) => arr(v.rows)).concat(vs.filter((v) => v.line).map((v) => [0, v.line[0], v.line[0]]));
    const lo = Math.min(...all.map((r) => num(r[1]))), hi = Math.max(...all.map((r) => num(r[2])));
    const from = Number.isFinite(lo) ? lo : 0, to = Number.isFinite(hi) && hi > from ? hi : from + 1;
    const X = (x) => 24 + ((num(x) - from) / (to - from)) * 500;
    const n = Math.max(1, most(vs, (v) => arr(v.rows).length));
    const top = vs.some((v) => v.line) ? 20 : 4;
    const base = top + n * 27 + 4;
    const jump = Math.max(1, Math.ceil((to - from) / 12));
    return {
      w: 600, h: base + 20,
      draw(v) {
        let axis = '';
        for (let x = Math.ceil(from); x <= to; x += jump) axis += `<path class="axis thin" d="M${num(X(x))} 0 v5"/>${words(x, X(x), 17, 's')}`;
        const out = [piece('axis', 0, 0, base, `<path class="axis" d="M14 0 H534"/>${axis}`)];
        arr(v.rows).forEach(([id, a, b, label], i) => {
          const w = Math.max(6, X(b) - X(a));
          const t = `[${num(a)}, ${num(b)}]${label ? ' ' + label : ''}`;
          const inside = wide(t) + 8 < w;
          out.push(piece('i' + id, 1, X(a), top + i * 27, `<rect class="c ${state(v, i)}" width="${num(w)}" height="22" rx="4"/>${words(t, inside ? w / 2 : w + 6, 16, 'v small', inside ? 'middle' : 'start')}`, t));
        });
        if (v.line) out.push(piece('line', 2, X(v.line[0]), 0, `<path class="sweep" d="M0 14 V${base}"/>${words(v.line[1] || num(v.line[0]), 0, 10, 's strong')}`));
        return out;
      },
    };
  },

  sketch(vs) {
    const U = 6.4;
    const low = (s) => { const n = arr(s[1]).map(num); return s[0] === 'box' ? n[1] + n[3] : s[0] === 'circle' ? n[1] + n[2] : s[0] === 'text' ? n[1] + 1 : Math.max(n[1], n[3]); };
    return {
      w: 100 * U, h: clamp(most(vs, (v) => most(arr(v.shapes), low)) * U + 10, 40, 700),
      draw(v) {
        return arr(v.shapes).map(([kind, list, t, c], i) => {
          const n = arr(list).map((x) => num(x) * U);
          const cls = color(c);
          let html = '';
          if (kind === 'box') html = `<rect class="c ${cls}" x="${num(n[0])}" y="${num(n[1])}" width="${Math.max(1, num(n[2]))}" height="${Math.max(1, num(n[3]))}" rx="5"/>${lines(t, n[0] + n[2] / 2, n[1] + n[3] / 2, n[2] - 10)}`;
          if (kind === 'circle') html = `<circle class="c ${cls}" cx="${num(n[0])}" cy="${num(n[1])}" r="${Math.max(1, num(n[2]))}"/>${lines(t, n[0], n[1], n[2] * 1.7)}`;
          if (kind === 'line') html = `<path class="edge ${cls}" d="M${num(n[0])} ${num(n[1])} L${num(n[2])} ${num(n[3])}"/>${words(t, (n[0] + n[2]) / 2, (n[1] + n[3]) / 2 - 6, 's strong halo')}`;
          if (kind === 'arrow') html = arrow(n[0], n[1], n[2], n[3], cls || 'strong') + words(t, (n[0] + n[2]) / 2, (n[1] + n[3]) / 2 - 7, 's strong halo');
          if (kind === 'text') html = words(t, n[0], n[1], 'say ' + cls, 'start');
          return piece('s' + i, kind === 'box' || kind === 'circle' ? 0 : 1, 0, 0, html, t);
        });
      },
    };
  },
};

// text in a box, on as many lines as it needs
function lines(t, x, y, w) {
  const rows = [''];
  for (const word of String(t ?? '').split(/\s+/)) {
    const next = (rows[rows.length - 1] + ' ' + word).trim();
    if (wide(next, 7.6) > w && rows[rows.length - 1]) rows.push(word); else rows[rows.length - 1] = next;
  }
  return rows.map((r, i) => words(r, x, y + 5 + (i - (rows.length - 1) / 2) * 17, 'v small')).join('');
}
function head(x, y, dx, dy, cls) {
  const d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  return `<path class="head ${cls}" d="M${num(x)} ${num(y)} L${num(x - ux * 9 - uy * 4.5)} ${num(y - uy * 9 + ux * 4.5)} L${num(x - ux * 9 + uy * 4.5)} ${num(y - uy * 9 - ux * 4.5)} Z"/>`;
}
function arrow(x1, y1, x2, y2, cls = '') {
  const d = Math.hypot(x2 - x1, y2 - y1) || 1;
  return `<path class="edge ${cls}" d="M${num(x1)} ${num(y1)} L${num(x2 - (x2 - x1) / d * 6)} ${num(y2 - (y2 - y1) / d * 6)}"/>${head(x2, y2, x2 - x1, y2 - y1, cls)}`;
}
function bend(x1, y1, x2, y2, by, cls = '') {                       // over (by < 0) or under the row
  return `<path class="edge ${cls}" d="M${num(x1)} ${num(y1)} C${num(x1)} ${num(y1 + by)} ${num(x2)} ${num(y2 + by)} ${num(x2)} ${num(y2 + Math.sign(by) * 6)}"/>${head(x2, y2, 0, -by, cls)}`;
}

// ---- graphs and box diagrams: one layout for all steps, from everything that ever appears
function network(vs, m, boxes) {
  const names = [...new Set(vs.flatMap((v) => arr(v.nodes)))];
  const links = [...new Map(vs.flatMap((v) => arr(v.edges)).map((e) => [e[0] + '>' + e[1], e])).values()];
  const directed = vs.some((v) => v.directed);
  const label = (t) => (String(t).length > 34 ? String(t).slice(0, 33) + '…' : String(t));
  const W = (t) => (boxes ? Math.max(70, wide(label(t), 7.8) + 24) : Math.max(38, wide(label(t)) + 18));
  const H = boxes ? 38 : 38;
  const widest = most(names, W, 38);
  const noted = most(vs, (v) => most(Object.values(v.notes || {}), (t) => wide(t, 6.8)));
  const v0Notes = noted > 0;
  const place = new Map();
  const depth = new Map();
  const given = vs.map((v) => v.pos).find((p) => p && typeof p === 'object');
  const spread = Math.max(widest, noted) + Math.max(46, most(links, (e) => wide(e[2], 6.8)) + 30);
  const tall = 72 + (noted ? 14 : 0);

  if (given && names.every((n) => Array.isArray(given[n]))) {
    for (const n of names) { place.set(n, [num(given[n][0]) * spread * 0.8, num(given[n][1]) * tall]); }
  } else {
    const kids = new Map(names.map((n) => [n, []]));
    for (const [a, b] of links) if (a !== b && kids.has(a)) { kids.get(a).push(b); if (!directed && kids.has(b)) kids.get(b).push(a); }
    const treeLike = !directed && links.length <= names.length - 1;
    if (directed || treeLike) {
      if (directed) {                                                // depth = longest way in; an arrow that closes a cycle is ignored
        const mark = new Map();
        const order = [];
        const visit = (n) => { mark.set(n, 1); for (const k of kids.get(n)) if (!mark.has(k)) visit(k); mark.set(n, 2); order.unshift(n); };
        const into = new Set(links.filter((e) => e[0] !== e[1]).map((e) => e[1]));
        for (const n of [...names.filter((x) => !into.has(x)), ...names]) if (!mark.has(n)) visit(n);
        const rank = new Map(order.map((n, i) => [n, i]));
        for (const n of order) depth.set(n, 0);
        for (const n of order) for (const k of kids.get(n)) if (rank.get(k) > rank.get(n)) depth.set(k, Math.max(depth.get(k), depth.get(n) + 1));
      } else {
        for (const s of names) {
          if (depth.has(s)) continue;
          depth.set(s, 0);
          for (const q = [s]; q.length;) { const n = q.shift(); for (const k of kids.get(n)) if (!depth.has(k)) { depth.set(k, depth.get(n) + 1); q.push(k); } }
        }
      }
      const layers = [];
      for (const n of names) (layers[depth.get(n)] = layers[depth.get(n)] || []).push(n);
      const spotIn = new Map();
      layers.forEach((l, d) => {                                     // near their parents, so fewer lines cross
        const score = (n) => { const p = links.filter((e) => e[1] === n && spotIn.has(e[0])).map((e) => spotIn.get(e[0])); return p.length ? p.reduce((a, b) => a + b, 0) / p.length : 0; };
        if (d) { const s = new Map(l.map((n) => [n, score(n)])); l.sort((a, b) => s.get(a) - s.get(b)); }
        l.forEach((n, i) => spotIn.set(n, i - (l.length - 1) / 2));
      });
      const down = layers.length * spread > 780;                     // too many layers to go across: go down
      for (const n of names) { const d = depth.get(n), i = spotIn.get(n); place.set(n, down ? [i * (Math.max(widest, noted) + 26), d * (tall + 4)] : [d * spread, i * tall]); }
    } else {
      const R = Math.max(72, (names.length * Math.max(60, widest + 24)) / 6.28);
      names.forEach((n, i) => { const a = (i / names.length) * 6.283 - 1.571; place.set(n, [Math.cos(a) * R * 1.35, Math.sin(a) * R]); });
    }
  }
  const pinned = vs.some((v) => arr(v.at).length);
  const xs = [...place.values()].map((p) => p[0]), ys = [...place.values()].map((p) => p[1]);
  const half = Math.max(widest, noted) / 2;
  const dx = names.length ? half + 6 - Math.min(...xs) : 0, dy = names.length ? H / 2 + (pinned ? 24 : 6) - Math.min(...ys) : 0;
  for (const p of place.values()) { p[0] += dx; p[1] += dy; }
  const edge = (n, tx, ty, pad) => {                                 // where a line towards (tx, ty) leaves the node
    const [x, y] = place.get(n);
    const ax = tx - x, ay = ty - y;
    const hw = W(n) / 2 + pad, hh = H / 2 + pad;
    const d = Math.hypot(ax, ay) || 1;
    const t = boxes || hw > hh + 3 ? Math.min(ax ? hw / Math.abs(ax) : 9, ay ? hh / Math.abs(ay) : 9) : hh / d;
    return [x + ax * t, y + ay * t];
  };
  const both = new Set(links.map((e) => e[0] + '>' + e[1]));
  // how far each line bends: straight if that is free, otherwise the first bend that stays clear of the other nodes
  const middle = (a, b, by) => { const [ax, ay] = place.get(a), [bx, by2] = place.get(b); const d = Math.hypot(bx - ax, by2 - ay) || 1; return [(ax + bx) / 2 + ((by2 - ay) / d) * by, (ay + by2) / 2 - ((bx - ax) / d) * by]; };
  const bends = new Map(links.filter(([a, b]) => a !== b).map(([a, b]) => {
    const [ax, ay] = place.get(a), [bx, by] = place.get(b);
    const free = (c) => {
      const [cx, cy] = middle(a, b, c);
      let least = 99;
      for (const n of names) {
        if (n === a || n === b) continue;
        const [x, y] = place.get(n);
        for (let t = 0.05; t < 1; t += 0.05) {
          const px = (1 - t) ** 2 * ax + 2 * t * (1 - t) * cx + t * t * bx, py = (1 - t) ** 2 * ay + 2 * t * (1 - t) * cy + t * t * by;
          least = Math.min(least, Math.max(Math.abs(px - x) - W(n) / 2, Math.abs(py - y) - H / 2 - ((v0Notes && py > y) ? 14 : 0)));
        }
      }
      return least;
    };
    const tries = directed && both.has(b + '>' + a) ? [22, 60, 100] : [0, 44, -44, 80, -80, 120, -120];
    const good = tries.find((c) => free(c) > 5);
    return [a + '>' + b, good === undefined ? tries.reduce((x, y) => (free(y) > free(x) ? y : x)) : good];
  }));
  // the bends may leave the box of the nodes: make room above, below and at the left
  const tips = links.filter(([a, b]) => bends.get(a + '>' + b)).map(([a, b]) => { const c = middle(a, b, bends.get(a + '>' + b)); return [(place.get(a)[0] + 2 * c[0] + place.get(b)[0]) / 4, (place.get(a)[1] + 2 * c[1] + place.get(b)[1]) / 4]; });
  const upBy = Math.max(0, 16 - Math.min(99, ...tips.map((p) => p[1]))), leftBy = Math.max(0, 6 - Math.min(99, ...tips.map((p) => p[0])));
  for (const p of place.values()) { p[0] += leftBy; p[1] += upBy; }
  return {
    w: names.length ? Math.max(Math.max(...[...place.values()].map((p) => p[0])) + half + 8, ...tips.map((p) => p[0] + leftBy + 8)) : 90,
    h: names.length ? Math.max(Math.max(...[...place.values()].map((p) => p[1])) + H / 2 + (noted ? 20 : 6), ...tips.map((p) => p[1] + upBy + 10)) : 36,
    draw(v) {
      const out = [];
      if (!arr(v.nodes).length) out.push(empty(90, 34));
      for (const [a, b, t, c] of arr(v.edges)) {
        if (!place.has(a) || !place.has(b)) continue;
        const [ax, ay] = place.get(a), [bx, by] = place.get(b);
        const cls = color(c);
        if (a === b) { out.push(piece(`e${a}>${b}`, 0, ax, ay, `<path class="edge ${cls}" d="M-10 -${H / 2} c-14 -26 34 -26 20 0"/>`)); continue; }
        const curve = bends.get(a + '>' + b) ?? bends.get(b + '>' + a) ?? 0;
        const [cx, cy] = middle(a, b, curve);
        const [x1, y1] = edge(a, curve ? cx : bx, curve ? cy : by, 0);
        const [x2, y2] = edge(b, curve ? cx : ax, curve ? cy : ay, directed ? 1 : 0);
        const fx = curve ? cx : x1, fy = curve ? cy : y1;
        const e = Math.hypot(x2 - fx, y2 - fy) || 1;
        const ex = directed ? x2 - ((x2 - fx) / e) * 6 : x2, ey = directed ? y2 - ((y2 - fy) / e) * 6 : y2;
        const mx = curve ? (x1 + 2 * cx + x2) / 4 : (x1 + x2) / 2, my = curve ? (y1 + 2 * cy + y2) / 4 : (y1 + y2) / 2;
        out.push(piece(`e${a}>${b}`, 0, 0, 0, `<path class="edge ${cls}" d="M${num(x1)} ${num(y1)} ${curve ? `Q${num(cx)} ${num(cy)}` : 'L'} ${num(ex)} ${num(ey)}"/>${directed ? head(x2, y2, x2 - fx, y2 - fy, cls) : ''}`));
        if (t) out.push(piece(`l${a}>${b}`, 2, mx, my - (Math.abs(by - ay) < 8 ? 6 : -4), words(t, 0, 0, 's strong halo'), t));
      }
      for (const n of arr(v.nodes)) {
        const p = place.get(n);
        if (!p) continue;
        const w = W(n);
        out.push(piece('n:' + n, 1, p[0] - w / 2, p[1] - H / 2, `<rect class="c ${state(v, n)}" width="${num(w)}" height="${H}" rx="${boxes ? 5 : 19}"/>${words(label(n), w / 2, H / 2 + 5, boxes ? 'v small' : 'v')}`));
        const note = (v.notes || {})[n];
        if (note !== undefined && note !== '') out.push(piece('t:' + n, 2, p[0], p[1] + H / 2 + 14, words(note, 0, 0, 's strong halo'), note));
      }
      const used = {};
      for (const [name, n] of arr(v.at)) {
        const p = place.get(n);
        if (!p) continue;
        const lv = used[n] = (used[n] ?? -1) + 1;
        out.push(piece('p:' + name, 2, p[0], p[1] - H / 2 - 3, `<g class="ptr ${tone(m, name)}">${lv ? '' : '<path d="M0 0 L5 -7 H-5 Z"/>'}${words(name, lv * 34, -10, 'halo')}</g>`));
      }
      return out;
    },
  };
}

// all frames of a drawing -> per view: its size and its pieces for every step
function pictures(frames) {
  const ids = new Map();
  for (const f of arr(frames)) for (const v of arr(f.views)) if (v && Object.prototype.hasOwnProperty.call(KINDS, v.type) && !ids.has(v.id)) ids.set(v.id, v);
  return [...ids].sort((a, b) => a[0] - b[0]).map(([id, first]) => {
    const steps = frames.map((f) => arr(f.views).find((v) => v.id === id && v.type === first.type) || null);
    const vs = steps.filter(Boolean);
    const m = { names: [...new Set(vs.flatMap((v) => arr(v.at).map((p) => p[0]).concat(arr(v.nil))))] };
    const k = KINDS[first.type](vs, m);
    return { name: first.name, type: first.type, w: Math.ceil(num(k.w)), h: Math.ceil(num(k.h)), steps: steps.map((v) => (v ? k.draw(v) : null)) };
  });
}

if (typeof module !== 'undefined' && module.exports) { module.exports = { pictures }; return; }

// ============================================================ the sandbox
let box = null;                                                      // { frame, ready: Promise }
const waiting = new Map();
let nextJob = 1;
function sandbox() {
  if (box && box.frame.isConnected) return box;
  const inJs = (s) => JSON.stringify(s).replace(/</g, '\\u003c');
  const worker = `${DrawKit.toString()}\nonmessage = (e) => { const d = JSON.parse(e.data); postMessage(JSON.stringify(DrawKit(d.code, d.inputs))); };`;
  const html = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:">
<script>
const url = URL.createObjectURL(new Blob([${inJs(worker)}], { type: 'text/javascript' }));
addEventListener('message', (e) => {
  if (e.source !== parent) return;
  const job = e.data;
  const w = new Worker(url);
  let over = false;
  const end = (r) => { if (over) return; over = true; clearTimeout(t); w.terminate(); parent.postMessage({ id: job.id, result: r }, '*'); };
  const t = setTimeout(() => end('{"error":"it ran for more than 3 seconds (an endless loop?)"}'), 3000);
  w.onmessage = (m) => end(String(m.data));
  w.onerror = (m) => { m.preventDefault(); end(JSON.stringify({ error: String(m.message || 'it could not run') })); };
  w.postMessage(JSON.stringify({ code: job.code, inputs: job.inputs }));
});
parent.postMessage({ ready: true }, '*');
<\/script>`;
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.hidden = true;
  frame.title = 'Drawing sandbox';
  frame.srcdoc = html;
  box = { frame };
  box.ready = new Promise((resolve) => { box.go = resolve; });
  document.body.append(frame);
  return box;
}
addEventListener('message', (e) => {
  if (!box || e.source !== box.frame.contentWindow || !e.data) return;
  if (e.data.ready) { box.go(); return; }
  const done = waiting.get(e.data.id);
  if (!done) return;
  waiting.delete(e.data.id);
  let r = null;
  if (typeof e.data.result === 'string' && e.data.result.length < 4e6) try { r = JSON.parse(e.data.result); } catch { /* not a drawing */ }
  done(r && typeof r === 'object' ? r : { error: 'the drawing could not be read' });
});
async function run(code, inputs) {
  const b = sandbox();
  const id = nextJob++;
  const result = new Promise((resolve) => {
    waiting.set(id, resolve);
    setTimeout(() => { if (waiting.delete(id)) resolve({ error: 'the drawing did not start' }); }, 8000);
  });
  await Promise.race([b.ready, result]);
  b.frame.contentWindow.postMessage({ id, code, inputs: inputs || null }, '*');
  const r = await result;
  r.frames = arr(r.frames).slice(0, 200);
  r.inputs = arr(r.inputs);
  r.code = arr(r.code);
  return r;
}

// ============================================================ the player
const NS = 'http://www.w3.org/2000/svg';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const button = (cls, t, title) => Object.assign(document.createElement('button'), { type: 'button', className: 'btn small ' + cls, textContent: t, title: title || '' });

function player(code, onFix) {
  const el = document.createElement('section');
  el.className = 'dw';
  el.setAttribute('aria-label', 'Drawing');
  el.innerHTML = '<p class="dw-wait">Drawing…</p>';
  let at = 0, timer = 0, result = null, pics = [], screens = [], go = () => {};

  function stop() { clearInterval(timer); timer = 0; const b = el.querySelector('.dw-play'); if (b) b.textContent = 'Play'; }

  function fail(why) {
    el.innerHTML = `<div class="dw-err"><p><b>This drawing did not work.</b> ${esc(why)}</p></div>`;
    if (!onFix) return;
    const b = button('', 'Draw it again');
    b.onclick = () => onFix(why);
    el.firstChild.append(b);
  }

  function paint(screen, pieces, move) {
    screen.fig.style.visibility = pieces ? '' : 'hidden';
    const keep = new Set();
    for (const p of pieces || []) {
      keep.add(p.k);
      let o = screen.have.get(p.k);
      const isNew = !o;
      if (isNew) {
        o = { g: document.createElementNS(NS, 'g'), html: '', v: p.v };
        screen.have.set(p.k, o);
        screen.layers[p.z].append(o.g);
      }
      o.g.style.transform = `translate(${p.x}px, ${p.y}px)`;
      if (o.html !== p.html) { o.g.innerHTML = p.html; o.html = p.html; }
      if (move && !calm.matches && (isNew || o.v !== p.v)) o.g.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
      o.v = p.v;
    }
    for (const [k, o] of screen.have) if (!keep.has(k)) { o.g.remove(); screen.have.delete(k); }
  }

  function show(i, move) {
    at = clamp(i, 0, result.frames.length - 1);
    const f = result.frames[at];
    el.classList.toggle('moving', !!move);
    screens.forEach((s, n) => paint(s, pics[n].steps[at], move));
    el.querySelectorAll('.dw-say > p').forEach((p, n) => p.classList.toggle('on', n === at));
    const live = el.querySelector('.dw-live');
    if (live && move) live.textContent = f.say;
    el.querySelectorAll('.dw-code > div').forEach((l, n) => l.classList.toggle('on', n === num(f.line) && f.line !== -1));
    const vars = el.querySelector('.dw-vars');
    if (vars) vars.innerHTML = arr(f.vars).map(([k, v]) => `<span><b>${esc(k)}</b> = ${esc(v)}</span>`).join('') || '&nbsp;';
    const range = el.querySelector('input[type="range"]');
    if (range) {
      range.value = String(at);
      el.querySelector('.dw-count').textContent = `${at + 1} / ${result.frames.length}`;
      el.querySelector('.dw-back').disabled = at === 0;
      el.querySelector('.dw-next').disabled = at === result.frames.length - 1;
    }
    if (at === result.frames.length - 1) stop();
  }

  function build() {
    const n = result.frames.length;
    const says = result.frames.some((f) => f.say);
    el.innerHTML = `
      <div class="dw-top${result.title ? '' : ' bare'}"><b>${esc(result.title)}</b></div>
      <div class="dw-main"><div class="dw-stage"></div>${result.code.length ? `<div class="dw-code" aria-label="Code">${result.code.map((l) => `<div>${esc(l) || ' '}</div>`).join('')}</div>` : ''}</div>
      ${result.frames.some((f) => arr(f.vars).length) ? '<div class="dw-vars"></div>' : ''}
      ${says ? `<div class="dw-say" aria-hidden="true">${result.frames.map((f) => `<p>${esc(f.say).replace(/`([^`]+)`/g, '<i>$1</i>')}</p>`).join('')}</div><p class="vh dw-live" aria-live="polite">${esc(result.frames[0].say)}</p>` : ''}
      ${n > 1 ? `<div class="dw-bar"><input type="range" min="0" max="${n - 1}" value="0" aria-label="Step"><span class="dw-count"></span></div>` : ''}
      ${result.cut ? `<p class="dw-note">Only the first ${n} steps are drawn.</p>` : ''}
      ${result.error ? `<p class="dw-note">The drawing stopped here: ${esc(result.error)}</p>` : ''}`;
    if (document.fullscreenEnabled) {
      const full = button('ghost', 'Full screen');
      full.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen().catch(() => {}); };
      el.querySelector('.dw-top').append(full);
    }
    const stage = el.querySelector('.dw-stage');
    screens = pics.map((p) => {
      const fig = document.createElement('figure');
      if (p.name) fig.append(Object.assign(document.createElement('figcaption'), { textContent: p.name }));
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', `0 0 ${p.w} ${p.h}`);
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', p.name || p.type);
      svg.style.setProperty('--w', p.w);
      const layers = [0, 1, 2].map(() => svg.appendChild(document.createElementNS(NS, 'g')));
      fig.append(svg);
      stage.append(fig);
      return { fig, layers, have: new Map() };
    });
    if (n > 1) {
      const bar = el.querySelector('.dw-bar');
      const back = button('dw-back', 'Back'), next = button('solid dw-next', 'Next'), play = button('dw-play', 'Play');
      go = (d) => { stop(); show(at + d, true); };
      back.onclick = () => go(-1);
      next.onclick = () => go(1);
      play.onclick = () => {
        if (timer) { stop(); return; }
        show(at === n - 1 ? 0 : at + 1, true);
        if (at === n - 1) return;
        play.textContent = 'Pause';
        timer = setInterval(() => { if (el.isConnected) show(at + 1, true); else stop(); }, 1900);
      };
      bar.prepend(back, next, play);
      bar.querySelector('input').oninput = (e) => { stop(); show(Number(e.target.value), false); };
    }
    if (result.inputs.length) tryRow();
    show(0, false);
  }

  function tryRow() {                                                // your own example: the same code, run again
    const form = document.createElement('form');
    form.className = 'dw-try';
    form.innerHTML = `<span>Try your own:</span>${result.inputs.map((x, i) => `<label>${esc(x.name)} = <input name="i${i}" value="${esc(x.value)}" size="${clamp(String(x.value).length, 4, 44)}" spellcheck="false" autocomplete="off"></label>`).join('')}<button class="btn small" type="submit">Run</button><p class="dw-note" role="alert"></p>`;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const say = form.querySelector('.dw-note');
      const inputs = {};
      for (const [i, x] of result.inputs.entries()) {
        const raw = form.elements['i' + i].value.trim();
        let v;
        try { v = JSON.parse(raw); } catch {
          try { v = JSON.parse(raw.replace(/'/g, '"')); } catch {
            if (!String(x.value).startsWith('"')) { say.textContent = `${x.name}: write it like ${x.value}`; return; }
            v = raw;                                                 // a word without quotes
          }
        }
        inputs[x.name] = v;
      }
      stop();
      say.textContent = 'Running…';
      const r = await run(code, inputs);
      if (!use(r)) say.textContent = `That input does not work here: ${r.error || 'nothing was drawn'}`;
    };
    el.append(form);
  }

  function use(r) {
    if (!r.frames.length) return false;
    try {
      const p = pictures(r.frames);
      const before = [result, pics];
      result = r;
      pics = p;
      try { build(); } catch (e) { [result, pics] = before; throw e; }
      return true;
    } catch (e) { r.error = r.error || String(e.message || e); return false; }
  }

  el.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
  // Safari does not focus a button you click: take the focus, so the arrow keys work after a click everywhere
  el.tabIndex = -1;
  el.addEventListener('click', () => { if (!el.contains(document.activeElement)) el.focus({ preventScroll: true }); });
  const ready = run(code).then((r) => { if (!use(r)) fail(r.error || 'nothing was drawn'); });
  return { el, ready };
}

// ============================================================ in a reply
// While a reply streams in, the page rebuilds its HTML many times a second. The players live in this cache and are put
// back into their slots, so a drawing keeps its step and its inputs.
const players = new Map();
const slot = (code, open) => `<div class="dw-slot" data-draw="${esc(code)}"${open ? ' data-open' : ''}></div>`;
function mount(root, { key = '', live = false, onFix = null, onReady = null } = {}) {
  if (!root) return;
  const times = {};
  for (const s of root.querySelectorAll('.dw-slot')) {
    const code = s.dataset.draw;
    if (live && s.hasAttribute('data-open')) { s.className = 'dw'; s.innerHTML = '<p class="dw-wait">Drawing…</p>'; continue; }
    times[code] = (times[code] || 0) + 1;
    const id = `${key}|${times[code]}|${code}`;
    let p = players.get(id);
    if (!p) {
      p = player(code, onFix);
      if (players.size >= 60) players.delete(players.keys().next().value);
      players.set(id, p);
      if (onReady) p.ready.then(onReady);
    }
    s.replaceWith(p.el);
  }
}

window.Draw = { slot, mount };
})();
